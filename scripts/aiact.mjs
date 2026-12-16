#!/usr/bin/env node
// eu-ai-act-register: deterministic EU AI Act screening for one system or a whole company.
// Zero dependencies, no network. Same input, same result.
//
//   node aiact.mjs register <register.json> [--as-of YYYY-MM-DD] [--json | --html] [--out file]
//   node aiact.mjs check <system.json> [--as-of YYYY-MM-DD] [--json | --html] [--out file]
//   node aiact.mjs import <tools.csv> [--company NAME] [--non-eu] [--out register.json]
//   node aiact.mjs training <register.json | tools.csv> [--html] [--out file]   (AI-literacy training kit)
//   (register also reads a .csv directly, with the same --company and --non-eu options)

import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import {
  LEGAL_BASIS, PROHIBITED, ANNEX_III, DEROGATIONS, TRANSPARENCY, DATES, TIMELINE, OBLIGATIONS, TIER_LABEL,
  GENERAL_TRIGGERS, DISCOVERY,
} from './rules.mjs';
import { registerHtml, checkHtml, page } from './html.mjs';
import { trainingKit, trainingMarkdown, trainingHtml } from './training.mjs';
import { importCsv } from './import.mjs';

const SOURCING = ['vendor', 'in-house', 'vendor-modified', 'own-name'];
const EXCLUSIONS = {
  military: { ref: 'Art. 2(3)', text: 'used exclusively for military, defence or national-security purposes' },
  research: { ref: 'Art. 2(6)', text: 'developed and put into service solely for scientific research and development' },
  personal: { ref: 'Art. 2(10)', text: 'used by a natural person in a purely personal, non-professional activity' },
};
const find = (list, key) => list.find((x) => x.key === key);
const keysOf = (list) => list.map((x) => x.key).join(', ');

// ---------- dates ----------
export function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${d} ${months[m - 1]} ${y}`;
}
const shortDate = (iso) => fmtDate(iso).replace(/(\d+) (\w{3})\w* (\d+)/, '$1 $2 $3');
const status = (iso, asOf) => (iso <= asOf ? 'Applies now' : `From ${shortDate(iso)}`);

// ---------- validation ----------
export function validate(sys, i = 0) {
  const where = `System ${sys?.id ?? i + 1}${sys?.name ? ` (${sys.name})` : ''}`;
  const errors = [];
  if (!sys || typeof sys !== 'object') return [`${where}: must be an object`];
  if (!sys.name) errors.push(`${where}: "name" is required`);
  if (!SOURCING.includes(sys.sourcing)) errors.push(`${where}: "sourcing" must be one of ${SOURCING.join(', ')}`);
  for (const [field, list] of [['prohibited', PROHIBITED], ['annexIII', ANNEX_III], ['transparency', TRANSPARENCY]]) {
    for (const k of sys[field] ?? []) if (!find(list, k)) errors.push(`${where}: unknown ${field} key "${k}". Valid: ${keysOf(list)}`);
  }
  if (sys.derogation && !find(DEROGATIONS, sys.derogation)) errors.push(`${where}: unknown derogation "${sys.derogation}". Valid: ${keysOf(DEROGATIONS)}`);
  if (sys.scope?.excluded && !EXCLUSIONS[sys.scope.excluded]) errors.push(`${where}: scope.excluded must be one of ${Object.keys(EXCLUSIONS).join(', ')}`);
  return errors;
}

// ---------- classification ----------
/**
 * Classify one AI system. `company` supplies defaults (e.g. euEstablished) that a system can override.
 * Returns role, tier, reasons, obligations, deadlines, next action, open questions and an urgency key.
 */
export function classify(sys, { asOf = today(), company = {} } = {}) {
  const errs = validate(sys);
  if (errs.length) throw new Error(errs.join('\n'));

  const scope = { euEstablished: company.euEstablished ?? true, placedOnEuMarket: false, outputUsedInEu: false, ...company.scope, ...sys.scope };
  const reasons = [];
  const notes = [];
  const questions = [...(sys.uncertain ?? [])];
  const context = (sys.context ?? []).map(String);
  const obligations = [];
  const deadlines = [];

  // Role (Art. 3(3), 3(4), 25)
  const provider = ['in-house', 'own-name'].includes(sys.sourcing);
  let roles = provider ? (sys.usedInternally === false ? ['provider'] : ['provider', 'deployer']) : ['deployer'];

  // Territorial and material scope (Art. 2)
  if (scope.excluded) {
    const ex = EXCLUSIONS[scope.excluded];
    reasons.push({ text: `Outside the AI Act: ${ex.text}.`, ref: ex.ref });
    return finish({ sys, roles, tier: 'out-of-scope', reasons, notes, questions, obligations, deadlines, asOf, scope });
  }
  const inScope = scope.euEstablished || scope.placedOnEuMarket || scope.outputUsedInEu;
  if (!inScope) {
    reasons.push({ text: 'Not established in the EU, not placed on the EU market, and its output is not used in the EU.', ref: 'Art. 2(1)' });
    questions.push('Is any output of this system (decisions, scores, content) used in the EU, for example about EU customers or employees? If yes, the AI Act applies.');
    return finish({ sys, roles, tier: 'out-of-scope', reasons, notes, questions, obligations, deadlines, asOf, scope });
  }
  if (!scope.euEstablished) {
    reasons.push({
      text: scope.placedOnEuMarket
        ? 'Established outside the EU, but placed on the EU market or put into service in the EU, so the AI Act applies as for an EU company.'
        : 'Established outside the EU, but its output is used in the EU, so the AI Act applies.',
      ref: scope.placedOnEuMarket ? 'Art. 2(1)(a)' : 'Art. 2(1)(c)',
    });
    if (roles.includes('provider') && scope.placedOnEuMarket) notes.push('Providers established outside the EU must appoint an authorised representative in the EU for high-risk systems.');
  }

  // Tier
  const prohibited = (sys.prohibited ?? []).map((k) => find(PROHIBITED, k));
  const annex = (sys.annexIII ?? []).map((k) => find(ANNEX_III, k));
  let tier = 'minimal';
  let derogation = null;

  if (prohibited.length) {
    tier = 'prohibited';
    prohibited.forEach((p) => {
      reasons.push({ text: `Prohibited practice: ${p.label}.`, ref: p.ref });
      deadlines.push({ date: p.from, what: `Prohibition ${p.ref}` });
    });
    obligations.push(...OBLIGATIONS.prohibited);
  } else if (sys.annexI) {
    tier = 'high';
    reasons.push({ text: 'Safety component of (or itself) a product covered by EU harmonisation legislation in Annex I that requires third-party conformity assessment.', ref: 'Art. 6(1)' });
    deadlines.push({ date: DATES.highRiskAnnexI, what: 'High-risk obligations (Annex I products)' });
    questions.push('Is its intended purpose to prevent or mitigate risks to health and safety (a safety function under the amended Art. 3(14))? Assistance, efficiency or convenience functions are not safety components on that ground alone.');
  } else if (annex.length) {
    const d = sys.derogation ? find(DEROGATIONS, sys.derogation) : null;
    if (d && sys.profiling) {
      tier = 'high';
      annex.forEach((a) => reasons.push({ text: `High-risk use: ${a.label}.`, ref: a.ref }));
      reasons.push({ text: 'The Art. 6(3) exception cannot apply because the system profiles natural persons.', ref: 'Art. 6(3), last subparagraph' });
    } else if (d) {
      derogation = d;
      reasons.push({ text: `Listed in ${annex.map((a) => a.ref).join(', ')}, but not high-risk because it ${d.label}, provided it poses no significant risk of harm.`, ref: d.ref });
      obligations.push(...OBLIGATIONS.derogation);
      questions.push('Can you show the system poses no significant risk to health, safety or fundamental rights, and does not materially influence the outcome of decisions? The Art. 6(3) assessment must be documented.');
    } else {
      tier = 'high';
      annex.forEach((a) => reasons.push({ text: `High-risk use: ${a.label}.`, ref: a.ref }));
    }
    if (tier === 'high') deadlines.push({ date: DATES.highRiskAnnexIII, what: 'High-risk obligations (Annex III)' });
    if (annex.some((a) => a.key === 'critical-infra')) questions.push('Critical infrastructure is high-risk only for safety components: is the system’s intended purpose to prevent or mitigate risks to health and safety of persons or property?');
  }

  // A deployer that substantially modifies a high-risk system becomes its provider (Art. 25(1)).
  if (tier === 'high' && sys.sourcing === 'vendor-modified') {
    roles = ['provider', 'deployer'];
    reasons.push({ text: 'Modifying a high-risk system substantially, or changing its intended purpose, makes you its provider.', ref: 'Art. 25(1)(b), (c)' });
    questions.push('Does your modification count as substantial, or change the intended purpose? If not, you remain a deployer.');
  }

  if (tier === 'high') {
    if (roles.includes('provider')) obligations.push(...OBLIGATIONS.highProvider);
    if (roles.includes('deployer')) {
      obligations.push(...OBLIGATIONS.highDeployer);
      if (sys.workplace || annex.some((a) => ['recruitment', 'workforce'].includes(a.key))) obligations.push(OBLIGATIONS.highDeployerWorkplace);
      // Art. 27: public bodies and private providers of public services (except critical infrastructure, Annex III(2)), and credit or insurance scoring.
      const friaPublic = (sys.publicAuthority || sys.publicService) && !annex.every((a) => a.key === 'critical-infra');
      if (friaPublic || annex.some((a) => ['credit', 'insurance'].includes(a.key))) obligations.push(OBLIGATIONS.highDeployerFria);
      if (sys.publicAuthority) obligations.push(OBLIGATIONS.highDeployerPublic);
    }
    if (sys.publicAuthority) deadlines.push({ date: DATES.publicAuthorities, what: 'Systems already on the market and used by public authorities' });
    if (!roles.includes('provider')) notes.push('As deployer you rely on the provider’s conformity assessment. Ask the vendor now for its compliance plan, instructions for use and the date its system will conform.');
  }

  // Transparency (Art. 50) applies on top of any tier except prohibited, and depends on the role.
  if (tier !== 'prohibited') {
    for (const k of sys.transparency ?? []) {
      const t = find(TRANSPARENCY, k);
      if (roles.includes(t.duty)) {
        if (tier === 'minimal') tier = 'limited';
        reasons.push({ text: `Transparency duty: ${t.label}.`, ref: t.ref });
        obligations.push({ text: t.obligation, ref: t.ref });
        const legacy = k === 'synthetic' && sys.genAiMarketedBefore2026;
        deadlines.push({ date: legacy ? DATES.art50_2Legacy : DATES.general, what: legacy ? `${t.ref} for systems on the market before 2 August 2026` : `Transparency ${t.ref}` });
      } else {
        notes.push(`${t.ref} (${t.label}) is the ${t.duty}’s duty, not yours. Check that your ${t.duty} meets it.`);
      }
    }
  }

  if (tier === 'minimal' && !derogation) reasons.push({ text: 'No prohibited practice, no high-risk use and no transparency duty for your role.', ref: 'Art. 5, 6, 50' });
  notes.unshift(...context);
  if (sys.personalData) notes.push(tier === 'high' && roles.includes('deployer')
    ? 'Personal data: a GDPR data protection impact assessment is likely required; use the provider’s information under Art. 13 for it.'
    : 'Personal data: check whether a GDPR data protection impact assessment (GDPR Art. 35) is required.');

  return finish({ sys, roles, tier, reasons, notes, questions, obligations, deadlines, asOf, scope, derogation });
}

function finish({ sys, roles, tier, reasons, notes, questions, obligations, deadlines, asOf, scope, derogation = null }) {
  if (tier !== 'out-of-scope') {
    obligations.push(OBLIGATIONS.literacy);
    deadlines.push({ date: DATES.literacy, what: 'AI literacy (Art. 4)' });
  }
  deadlines.sort((a, b) => a.date.localeCompare(b.date));
  const tierDeadline = deadlines.find((d) => !d.what.startsWith('AI literacy'));
  const urgency = { prohibited: 0, high: 2, limited: 2, minimal: 8, 'out-of-scope': 9 }[tier];
  return {
    id: sys.id ?? null,
    name: sys.name,
    description: sys.description ?? '',
    roles,
    role: cap(roles.join(' and ')),
    tier,
    tierLabel: derogation ? 'Not high-risk (Art. 6(3))' : TIER_LABEL[tier],
    derogation: derogation?.ref ?? null,
    reasons,
    obligations,
    deadlines: deadlines.map((d) => ({ ...d, status: status(d.date, asOf) })),
    keyDate: tierDeadline?.date ?? null,
    applies: tierDeadline ? status(tierDeadline.date, asOf) : '–',
    nextAction: nextAction({ sys, roles, tier, derogation, tierDeadline, asOf }),
    notes,
    questions,
    provisional: (sys.uncertain ?? []).length > 0,
    users: sys.users ?? [],
    builders: sys.builders ?? [],
    owner: sys.ownerRole ?? null,
    canStop: sys.stopRole ?? null,
    triggers: [],
    scope,
    sortKey: `${urgency}-${tierDeadline?.date ?? '9999'}-${sys.name}`,
  };
}

function nextAction({ roles, tier, derogation, tierDeadline, asOf }) {
  const when = tierDeadline ? (tierDeadline.date <= asOf ? 'now' : `by ${shortDate(tierDeadline.date)}`) : 'now';
  if (tier === 'out-of-scope') return 'No AI Act duties. Recheck if its output starts being used in the EU.';
  if (tier === 'prohibited') return tierDeadline.date <= asOf ? 'Stop using it now, or redesign it.' : `Stop or redesign before ${shortDate(tierDeadline.date)}.`;
  if (tier === 'high') return roles.includes('provider')
    ? `Plan conformity assessment and the provider obligations ${when}.`
    : `Get the vendor’s compliance plan; set up oversight, logs and information duties ${when}.`;
  if (tier === 'limited') return `Meet the transparency duty ${when}.`;
  if (derogation) return 'Document the Art. 6(3) assessment and register the system.';
  return 'AI literacy only.';
}

// ---------- review triggers ----------
// Each candidate describes a realistic change in use. It is reported only if re-running the classification
// with that change actually changes the class or the role, so every trigger is backed by the rules.
const TRIGGER_CANDIDATES = [
  {
    when: (s, r) => !['high', 'prohibited', 'out-of-scope'].includes(r.tier) && !(s.annexIII ?? []).length && !s.annexI,
    change: (s) => ({ ...s, annexIII: ['recruitment'], derogation: undefined }),
    text: 'If it is used for decisions about people (hiring, performance, credit, insurance pricing, education)',
    short: 'Used for decisions about people',
    ref: 'Art. 6(2), Annex III',
  },
  {
    when: (s, r) => Boolean(r.derogation) && !s.profiling,
    change: (s) => ({ ...s, profiling: true }),
    text: 'If it starts profiling people, the Art. 6(3) exception no longer applies',
    short: 'Starts profiling people',
    ref: 'Art. 6(3)',
  },
  {
    when: (s, r) => Boolean(r.derogation),
    change: (s) => ({ ...s, derogation: undefined }),
    text: 'If it stops being a narrow or preparatory task and starts to shape the decision itself',
    short: 'Starts to shape the decision itself',
    ref: 'Art. 6(3)',
  },
  {
    when: (s, r) => s.sourcing === 'vendor' && r.tier === 'high',
    change: (s) => ({ ...s, sourcing: 'vendor-modified' }),
    text: 'If you modify it substantially or change its intended purpose',
    short: 'Substantially modified, or a new purpose',
    ref: 'Art. 25(1)(b), (c)',
  },
  {
    when: (s, r) => s.sourcing === 'vendor' && r.tier === 'high',
    change: (s) => ({ ...s, sourcing: 'own-name' }),
    text: 'If you put your own name or trademark on it',
    short: 'Your name or trademark on it',
    ref: 'Art. 25(1)(a)',
  },
  {
    when: (s, r) => r.tier !== 'prohibited' && (s.transparency ?? []).includes('synthetic') && !(s.transparency ?? []).includes('deepfake'),
    change: (s) => ({ ...s, transparency: [...s.transparency, 'deepfake'] }),
    text: 'If you publish realistic images, audio or video of real people, places or events made with it',
    short: 'Realistic content of real people or events published',
    ref: 'Art. 50(4)',
  },
  {
    when: (s, r) => r.tier !== 'prohibited' && ((s.transparency ?? []).includes('emotion') || (s.annexIII ?? []).includes('biometric')),
    change: (s) => ({ ...s, prohibited: ['emotion-workplace'] }),
    text: 'If it is used to infer the emotions of employees or students',
    short: 'Used to infer emotions at work or in education',
    ref: 'Art. 5(1)(f)',
  },
  {
    when: (s, r) => r.tier === 'out-of-scope' && !r.scope?.excluded,
    change: (s) => ({ ...s, scope: { ...s.scope, outputUsedInEu: true } }),
    text: 'If its output starts being used in the EU',
    short: 'Output used in the EU',
    ref: 'Art. 2(1)(c)',
  },
];

/** Changes in use that would change this system's class or role, each confirmed by re-running classify(). */
export function reviewTriggers(sys, opts = {}, base = classify(sys, opts)) {
  const out = [];
  for (const c of TRIGGER_CANDIDATES) {
    if (!c.when(sys, base)) continue;
    const next = classify(c.change(sys), opts);
    const roleChange = next.role !== base.role;
    if (next.tierLabel === base.tierLabel && !roleChange) continue;
    const gained = next.roles.filter((x) => !base.roles.includes(x));
    const roleText = gained.length ? `you also become its ${gained.join(' and ')}` : `you become its ${next.role.toLowerCase()}`;
    const becomes = next.tierLabel !== base.tierLabel ? `${next.tierLabel}${roleChange ? `, and ${roleText}` : ''}` : roleText;
    out.push({ if: c.text, short: c.short ?? c.text, becomes, ref: c.ref });
  }
  return out;
}

/** classify() plus the review triggers. */
export function screen(sys, opts = {}) {
  const r = classify(sys, opts);
  return { ...r, triggers: reviewTriggers(sys, opts, r) };
}

const cap = (s) => s[0].toUpperCase() + s.slice(1);
const today = () => new Date().toISOString().slice(0, 10);

// ---------- register ----------
export function register(input, { asOf = today() } = {}) {
  const company = input.company ?? {};
  const systems = input.systems ?? (Array.isArray(input) ? input : [input]);
  const errors = systems.flatMap((s, i) => validate(s, i));
  if (errors.length) throw new Error(errors.join('\n'));
  const results = systems.map((s) => screen(s, { asOf, company })).sort((a, b) => a.sortKey.localeCompare(b.sortKey));
  const counts = Object.fromEntries(Object.keys(TIER_LABEL).map((t) => [t, results.filter((r) => r.tier === t).length]));
  return { company, asOf, legalBasis: LEGAL_BASIS, results, counts, literacy: literacyPlan(results), timeline: TIMELINE };
}

// ---------- AI-literacy plan (Art. 4) ----------
export const LITERACY_BASELINE = {
  needs: 'what the tools can and cannot do; checking outputs for errors and made-up facts; what data may and may not be entered; when to escalate',
  measures: 'a short role-based session or e-learning, and a one-page usage guideline',
};

export function literacyPlan(results) {
  const groups = new Map();
  const add = (group, r, kind) => {
    if (!groups.has(group)) groups.set(group, { group, systems: [], oversight: false, builder: false, labelling: false, info: false });
    const g = groups.get(group);
    if (!g.systems.includes(r.name)) g.systems.push(r.name);
    if (kind === 'builder') g.builder = true;
    if (kind === 'user' && r.tier === 'high' && r.roles.includes('deployer')) g.oversight = true;
    if (kind === 'user' && r.obligations.some((o) => o.ref === 'Art. 50(4)')) g.labelling = true;
    if (kind === 'user' && r.obligations.some((o) => o.ref === 'Art. 50(3)')) g.info = true;
  };
  for (const r of results) {
    if (r.tier === 'out-of-scope' || r.tier === 'prohibited') continue;
    r.users.forEach((u) => add(u, r, 'user'));
    r.builders.forEach((b) => add(b, r, 'builder'));
  }
  return [...groups.values()].map((g) => {
    const needs = [];
    const measures = [];
    if (g.labelling) { needs.push('When and how to label AI-generated or manipulated content (Art. 50(4))'); measures.push('A labelling rule with examples in the usage guideline'); }
    if (g.info) { needs.push('Informing people exposed to emotion recognition or biometric categorisation (Art. 50(3))'); measures.push('A notice template for the people affected'); }
    if (g.oversight) {
      needs.push('Human oversight of a high-risk system: its instructions for use, limits and known risks, automation bias, how to override or stop it, logging and reporting (Art. 26(2))');
      measures.push('Hands-on training on the system before go-live, with a named oversight lead. Reading the instructions for use alone is not sufficient for high-risk deployers.');
    }
    if (g.builder) {
      needs.push('Provider duties for what you build: risk management, data quality and bias, documentation, human-oversight design, transparency design');
      measures.push('Technical training for the build team, linked to the project’s compliance checklist');
    }
    return { ...g, needs, measures, baselineOnly: needs.length === 0 };
  }).sort((a, b) => Number(b.oversight) - Number(a.oversight) || Number(b.builder) - Number(a.builder) || a.group.localeCompare(b.group));
}

// ---------- markdown ----------
const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const refList = (items) => items.map((x) => `- ${x.text} *(${x.ref})*`).join('\n');

export function systemMarkdown(r, level = '###', { withLiteracy = true, withReview = true } = {}) {
  const out = [`${level} ${r.id ? `${r.id} · ` : ''}${r.name}`];
  if (r.description) out.push(`*${r.description}*`);
  out.push(`**${r.tierLabel}** · ${r.role}${r.provisional ? ' · *provisional: open questions below*' : ''}`);
  out.push('', '**Why**', refList(r.reasons));
  const obl = withLiteracy ? r.obligations : r.obligations.filter((o) => o.ref !== 'Art. 4');
  if (obl.length) out.push('', '**What you must do**', refList(obl));
  const dated = r.deadlines.filter((d) => !d.what.startsWith('AI literacy'));
  if (dated.length) out.push('', '**When**', dated.map((d) => `- ${d.what}: ${d.status === 'Applies now' ? `applies now (since ${fmtDate(d.date)})` : `from ${fmtDate(d.date)}`}`).join('\n'));
  if (r.notes.length) out.push('', '**Notes**', r.notes.map((n) => `- ${n}`).join('\n'));
  if (r.questions.length) out.push('', '**Open questions**', r.questions.map((q) => `- ${q}`).join('\n'));
  if (withReview) {
    out.push('', `**Owner:** ${r.owner ?? 'not named yet'} · **Can stop it:** ${r.canStop ?? 'not named yet'}`);
    if (r.triggers?.length) out.push('', '**Review it when its use changes**', r.triggers.map((t) => `- ${t.if}: **${t.becomes}** *(${t.ref})*`).join('\n'));
  }
  return out.join('\n');
}

export function registerMarkdown(reg) {
  const { company, asOf, results, counts, literacy, legalBasis } = reg;
  const name = company.name ?? 'Your organisation';
  const act = results.filter((r) => !['minimal', 'out-of-scope'].includes(r.tier));
  const summary = [
    `${results.length} AI systems screened`,
    counts.prohibited && `**${counts.prohibited} prohibited**`,
    counts.high && `**${counts.high} high-risk**`,
    counts.limited && `${counts.limited} with transparency duties`,
    results.filter((r) => r.derogation).length && `${results.filter((r) => r.derogation).length} using the Art. 6(3) exception`,
    counts.minimal - results.filter((r) => r.derogation).length > 0 && `${counts.minimal - results.filter((r) => r.derogation).length} minimal risk`,
    counts['out-of-scope'] && `${counts['out-of-scope']} out of scope`,
  ].filter(Boolean).join(' · ');

  const out = [
    `# AI Act register: ${name}`,
    '',
    `Screening as of ${fmtDate(asOf)}. ${summary}.`,
    '',
    '| # | AI system | Role | Class | Applies | Next action |',
    '|---|---|---|---|---|---|',
    ...results.map((r, i) => `| ${i + 1} | ${esc(r.name)}${r.provisional ? ' ⚠︎' : ''} | ${r.role} | **${r.tierLabel}** | ${r.applies} | ${esc(r.nextAction)} |`),
    '',
    ...(results.some((r) => r.provisional) ? ['⚠︎ provisional: the result depends on open questions listed below.', ''] : []),
    'AI literacy (Art. 4) applies to every system in scope and is covered once, in the plan below.',
    '',
    '## Systems that need action',
    '',
    act.length ? act.map((r) => systemMarkdown(r, '###', { withLiteracy: false, withReview: false })).join('\n\n') : 'None beyond AI literacy.',
  ];
  const minimal = results.filter((r) => r.tier === 'minimal' || r.tier === 'out-of-scope');
  if (minimal.length) {
    out.push('', '## Minimal risk and out of scope', '', minimal.map((r) => `- **${r.name}**: ${r.tierLabel.toLowerCase()}. ${r.reasons[0].text} *(${r.reasons[0].ref})*${r.notes.length ? ` ${r.notes.join(' ')}` : ''}`).join('\n'));
  }
  out.push('', ...ownershipMarkdown(results));
  out.push('', ...literacyMarkdown(literacy));
  const qs = results.flatMap((r) => r.questions.map((q) => `- **${r.name}**: ${q}`));
  if (qs.length) out.push('', '## Questions for legal counsel', '', ...qs);
  out.push('', '## Key dates', '', reg.timeline.map((t) => `- **${fmtDate(t.date)}**${t.date <= asOf ? ' (applies)' : ''}: ${t.what}`).join('\n'));
  out.push('', ...discoveryMarkdown());
  out.push('', footer(legalBasis));
  return out.filter((x) => x !== null).join('\n');
}

export const OWNERSHIP_INTRO = 'Every system needs an owner who answers for it and someone who can switch it off, as roles rather than names. Review a system when its use changes, not on a fixed calendar: the triggers below are the changes that would change its class or your role.';
export const OVERSIGHT_NOTE = 'For high-risk systems you use, the person who can stop it should be the human-oversight lead, with the competence, training and authority to act (Art. 26(2)).';
export const missingOwner = (results) => results.filter((r) => r.tier !== 'out-of-scope' && (!r.owner || !r.canStop));
const triggerText = (r) => (r.triggers.length ? r.triggers.map((t) => `${t.short}: **${t.becomes}** *(${t.ref})*`).join('<br>') : 'General triggers only');

export function ownershipMarkdown(results) {
  const missing = missingOwner(results);
  const out = [
    '## Ownership and review',
    '',
    OWNERSHIP_INTRO,
    '',
    '| AI system | Owner | Can stop it | Review when (class-changing) |',
    '|---|---|---|---|',
    ...results.map((r) => `| ${esc(r.name)} | ${r.owner ? esc(r.owner) : '**missing**'} | ${r.canStop ? esc(r.canStop) : '**missing**'} | ${triggerText(r)} |`),
    '',
  ];
  if (missing.length) out.push(`**${missing.length} of ${results.length} systems have no named owner or off switch.** Name them as roles.`, '');
  if (results.some((r) => r.tier === 'high' && r.roles.includes('deployer'))) out.push(OVERSIGHT_NOTE, '');
  out.push('**Review every system when there is:**', '', ...GENERAL_TRIGGERS.map((t) => `- ${t}`));
  return out;
}

export function discoveryMarkdown() {
  return ['## Have you found all your AI?', '', 'A register is only as complete as its list. Check these sources for tools that are missing:', '', ...DISCOVERY.map((d) => `- [ ] ${d}`)];
}

export function literacyMarkdown(literacy) {
  if (!literacy.length) return ['## AI-literacy plan (Art. 4)', '', 'Add the groups who use each system (`users`) to generate the plan.'];
  return [
    '## AI-literacy plan (Art. 4)',
    '',
    'Providers and deployers must take measures to support the AI literacy of staff and others using AI on their behalf, such as contractors. No certificate, fixed course or specific level is required; an internal record is enough evidence.',
    '',
    `**Baseline for every group:** ${LITERACY_BASELINE.needs}. Suggested: ${LITERACY_BASELINE.measures}.`,
    '',
    '| Group | Systems | In addition to the baseline | Additional measures |',
    '|---|---|---|---|',
    ...literacy.map((g) => `| ${esc(g.group)} | ${esc(g.systems.join(', '))} | ${g.baselineOnly ? 'Baseline only' : esc(g.needs.join('. '))} | ${g.baselineOnly ? '–' : esc(g.measures.join('. '))} |`),
    '',
    '**Evidence log** (keep it internally; review it when tools or roles change):',
    '',
    '| Date | Group | Measure | Who took part | Next review |',
    '|---|---|---|---|---|',
    '| | | | | |',
  ];
}

export function footer(lb = LEGAL_BASIS) {
  return `---\n*Screening, not legal advice. Legal basis: ${lb.act}, as amended by ${lb.amendedBy}, checked on ${fmtDate(lb.checked)}. Confirm high-risk and prohibited results with legal counsel before deciding. Generated by [eu-ai-act-register](https://github.com/geopap/eu-ai-act-register) rules v${lb.rulesVersion}.*`;
}

export function checkMarkdown(r, asOf) {
  return [`# AI Act check: ${r.name}`, '', `Screening as of ${fmtDate(asOf)}.`, '', systemMarkdown(r, '##').split('\n').slice(1).join('\n'), '', ...literacyMarkdown(literacyPlan([r])), '', footer()].join('\n');
}

// ---------- CLI ----------
function args(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--json') o.json = true;
    else if (argv[i] === '--html') o.html = true;
    else if (argv[i] === '--non-eu') o.nonEu = true;
    else if (argv[i].startsWith('--')) o[argv[i].slice(2)] = argv[++i];
    else o._.push(argv[i]);
  }
  return o;
}

function main(argv) {
  const a = args(argv);
  const [cmd, file] = a._;
  const asOf = a['as-of'] ?? today();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(asOf)) throw new Error('--as-of must be a date like 2026-11-28');
  if (!file || !['register', 'check', 'import', 'training'].includes(cmd)) {
    throw new Error('Usage:\n  node aiact.mjs register <register.json | tools.csv> [--as-of YYYY-MM-DD] [--json | --html] [--out file]\n  node aiact.mjs check <system.json> [--as-of YYYY-MM-DD] [--json | --html] [--out file]\n  node aiact.mjs import <tools.csv> [--company NAME] [--non-eu] [--out register.json]\n  node aiact.mjs training <register.json | tools.csv> [--as-of YYYY-MM-DD] [--html] [--out file]');
  }
  if (a.json && a.html) throw new Error('Choose either --json or --html.');
  let input;
  let note = '';
  if (/\.csv$/i.test(file)) {
    if (cmd === 'check') throw new Error('check takes one system as JSON; use register for a CSV list.');
    const company = { ...(a.company ? { name: a.company } : {}), euEstablished: !a.nonEu };
    const imported = importCsv(readFileSync(file, 'utf8'), { company });
    input = imported.input;
    if (imported.ignored.length) note = `Ignored columns (not used for screening): ${imported.ignored.join(', ')}`;
  } else {
    input = JSON.parse(readFileSync(file, 'utf8'));
  }
  if (note) console.error(note);
  if (cmd === 'import') {
    const text = JSON.stringify(input, null, 2);
    if (a.out) { writeFileSync(a.out, text); return `Wrote ${a.out} (${input.systems.length} systems)`; }
    return text;
  }
  let text;
  if (cmd === 'training') {
    const kit = trainingKit(register(input, { asOf }));
    text = a.json ? JSON.stringify(kit, null, 2) : a.html ? trainingHtml(kit, page) : trainingMarkdown(kit);
  } else if (cmd === 'register') {
    const reg = register(input, { asOf });
    text = a.json ? JSON.stringify(reg, null, 2) : a.html ? registerHtml(reg) : registerMarkdown(reg);
  } else {
    const r = screen(input.system ?? input, { asOf, company: input.company ?? {} });
    text = a.json ? JSON.stringify(r, null, 2) : a.html ? checkHtml(r, asOf) : checkMarkdown(r, asOf);
  }
  if (a.out) {
    writeFileSync(a.out, text);
    return `Wrote ${a.out}`;
  }
  return text;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    console.log(main(process.argv.slice(2)));
  } catch (e) {
    console.error(`Error: ${e.message}`);
    process.exit(1);
  }
}
