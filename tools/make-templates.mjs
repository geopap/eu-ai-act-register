// Generates the spreadsheet templates and the CSV version of the Varnholt example.
//   node tools/make-templates.mjs            -> templates/ai-tools-template.csv, examples/company-register.csv
//   node tools/make-templates.mjs --spec | python3 tools/make-xlsx-template.py   -> templates/ai-tools-template.xlsx
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COLUMNS, TEMPLATE_HEADERS } from '../scripts/import.mjs';
import { PROHIBITED, ANNEX_III, TRANSPARENCY, DEROGATIONS, DISCOVERY } from '../scripts/rules.mjs';

const here = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const SOURCING_LABEL = { vendor: 'Vendor (bought)', 'in-house': 'In-house (we built it)', 'vendor-modified': 'Vendor, modified by us', 'own-name': 'Vendor, sold under our name' };
const HELP = {
  id: 'Optional reference, e.g. S-01.',
  name: 'Required. The tool or system, e.g. "CV screening in recruiting".',
  description: 'What it does and for whom, in one sentence.',
  sourcing: 'Required. Vendor (bought) · In-house (we built it) · Vendor, modified by us · Vendor, sold under our name.',
  annexIII: 'Only if it makes or supports decisions in one of these areas. Keys, separated by ";".',
  profiling: 'yes if it evaluates individuals: performance, reliability, behaviour, creditworthiness, health, location.',
  annexI: 'yes only if it is a safety component of a regulated product (machinery, medical device, lift, toy…) needing third-party conformity assessment.',
  prohibited: 'Usually empty. Keys, separated by ";".',
  transparency: 'Keys, separated by ";". Set every one that fits; the screening decides whose duty it is.',
  derogation: 'Usually empty. Only for an Annex III use that is narrow or preparatory, never with profiling.',
  workplace: 'yes if it makes or supports decisions about employees.',
  publicAuthority: 'yes if your organisation is a public body.',
  publicService: 'yes if you are a private body providing public services.',
  personalData: 'yes if it processes personal data.',
  placedOnEuMarket: 'Only for companies outside the EU: yes if you sell or offer it in the EU.',
  outputUsedInEu: 'Only for companies outside the EU: yes if its output is used in the EU.',
  excluded: 'Usually empty. military · research · personal.',
  genAiMarketedBefore2026: 'Generative systems you provide that were on the market before 2 August 2026: yes.',
  usedInternally: 'For systems you build: no if you only sell it and do not use it yourself.',
  users: 'Groups of people who use it, separated by ";" (roles, not names).',
  builders: 'Teams that build or change it, separated by ";".',
  ownerRole: 'The role that answers for it, e.g. "Head of Recruiting". A role, not a name.',
  stopRole: 'The role that can switch it off or suspend it. For high-risk systems: the human-oversight lead.',
  context: 'Facts worth showing with the result, separated by ";".',
  uncertain: 'Questions that could change the result, separated by ";".',
};

const csvCell = (v) => (/[",\n;]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
const csvLine = (cells) => cells.map((c) => csvCell(String(c ?? ''))).join(',');
const fields = Object.keys(COLUMNS);

function toRow(sys) {
  return fields.map((f) => {
    const v = ['placedOnEuMarket', 'outputUsedInEu', 'excluded'].includes(f) ? sys.scope?.[f] : sys[f];
    if (v === undefined || v === null) return '';
    if (f === 'sourcing') return SOURCING_LABEL[v];
    if (typeof v === 'boolean') return v ? 'yes' : 'no';
    if (Array.isArray(v)) return v.join('; ');
    return v;
  });
}

if (process.argv.includes('--spec')) {
  const keys = (list) => list.map((x) => ({ key: x.key, ref: x.ref, label: x.label }));
  console.log(JSON.stringify({
    headers: TEMPLATE_HEADERS,
    types: fields.map((f) => COLUMNS[f][0]),
    help: fields.map((f) => HELP[f]),
    sourcing: Object.values(SOURCING_LABEL),
    discovery: DISCOVERY,
    keys: { 'Used for decisions about people': keys(ANNEX_III), 'Prohibited practice': keys(PROHIBITED), Transparency: keys(TRANSPARENCY), 'Art. 6(3) exception': keys(DEROGATIONS) },
  }));
} else {
  writeFileSync(here('templates/ai-tools-template.csv'), `${csvLine(TEMPLATE_HEADERS)}\n`);
  const ex = JSON.parse(readFileSync(here('examples/company-register.json'), 'utf8'));
  writeFileSync(here('examples/company-register.csv'), [csvLine(TEMPLATE_HEADERS), ...ex.systems.map((s) => csvLine(toRow(s)))].join('\n') + '\n');
  console.log('Wrote templates/ai-tools-template.csv and examples/company-register.csv');
}
