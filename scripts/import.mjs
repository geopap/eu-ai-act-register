// Spreadsheet import: turns a CSV list of AI tools (the template in templates/, or any export that uses
// its column names) into the register input. Zero dependencies. Excel files: save as CSV first.
//
// Rules: plain-language headers or the JSON field names; comma or semicolon separated (detected);
// lists in a cell separated by ";" (or "," for keys); yes/no cells; unknown columns are ignored and reported,
// so columns with owners' names or e-mail addresses never reach the register. Owners are
// recorded as roles ("Owner (role)"); a plain "Owner" column is ignored, because it usually holds names.

// ---------- CSV ----------
export function parseCsv(text) {
  const src = String(text).replace(/^﻿/, '');
  const firstLine = src.split(/\r?\n/, 1)[0];
  const count = (ch) => firstLine.replace(/"[^"]*"/g, '').split(ch).length - 1;
  const sep = count(';') > count(',') ? ';' : ',';
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell === '') quoted = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim() !== ''));
}

// ---------- columns ----------
const norm = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');

// field: [type, ...header aliases]. Types: text, list (";"), keys (";" or ","), bool, sourcing, scope-bool, excluded.
export const COLUMNS = {
  id: ['text', 'ID'],
  name: ['text', 'AI system', 'Name', 'Tool', 'System'],
  description: ['text', 'What it does', 'Description', 'Purpose'],
  sourcing: ['sourcing', 'Who built it', 'Sourcing', 'Built or bought'],
  annexIII: ['keys', 'Used for decisions about people', 'High-risk area', 'Annex III'],
  profiling: ['bool', 'Profiles people', 'Profiling'],
  annexI: ['bool', 'Safety part of a regulated product', 'Safety component', 'Annex I'],
  prohibited: ['keys', 'Prohibited practice', 'Prohibited'],
  transparency: ['keys', 'Transparency'],
  derogation: ['text', 'Art. 6(3) exception', 'Exception', 'Derogation'],
  workplace: ['bool', 'Decisions about employees', 'Workplace'],
  publicAuthority: ['bool', 'Public authority'],
  publicService: ['bool', 'Public service'],
  personalData: ['bool', 'Personal data'],
  placedOnEuMarket: ['scope-bool', 'Sold or offered in the EU', 'Placed on EU market'],
  outputUsedInEu: ['scope-bool', 'Output used in the EU'],
  excluded: ['excluded', 'Excluded'],
  genAiMarketedBefore2026: ['bool', 'Generative AI on the market before 2 Aug 2026', 'Gen AI marketed before 2026'],
  usedInternally: ['bool', 'Used internally', 'We also use it'],
  users: ['list', 'Who uses it', 'Users'],
  builders: ['list', 'Who builds it', 'Builders'],
  ownerRole: ['text', 'Owner (role)', 'Owner role', 'System owner role'],
  stopRole: ['text', 'Who can stop it (role)', 'Can stop it', 'Off switch'],
  context: ['list', 'Notes', 'Context'],
  uncertain: ['list', 'Open questions', 'Uncertain'],
};
export const TEMPLATE_HEADERS = Object.values(COLUMNS).map(([, header]) => header);

const HEADER_TO_FIELD = new Map();
for (const [field, [, ...aliases]] of Object.entries(COLUMNS)) {
  HEADER_TO_FIELD.set(norm(field), field);
  for (const a of aliases) HEADER_TO_FIELD.set(norm(a), field);
}

const YES = new Set(['yes', 'y', 'true', '1', 'x', 'ja', 'oui', 'si']);
const NO = new Set(['no', 'n', 'false', '0', 'nein', 'non']);
function bool(v, where) {
  const s = v.trim().toLowerCase();
  if (s === '') return undefined;
  if (YES.has(s)) return true;
  if (NO.has(s)) return false;
  throw new Error(`${where}: "${v}" is not yes or no`);
}

function sourcing(v, where) {
  const s = v.trim().toLowerCase();
  if (!s) return undefined;
  if (['vendor', 'in-house', 'vendor-modified', 'own-name'].includes(s)) return s;
  if (/modif|changed|adapted/.test(s)) return 'vendor-modified';
  if (/own name|our name|own-name|brand|white.?label/.test(s)) return 'own-name';
  if (/in-house|inhouse|we built|built by us|own build|internal/.test(s)) return 'in-house';
  if (/vendor|bought|purchased|licen[cs]ed|saas|third.?party|supplier/.test(s)) return 'vendor';
  throw new Error(`${where}: "${v}" is not one of: Vendor (bought), In-house (we built it), Vendor, modified by us, Vendor, sold under our name`);
}

const list = (v, sep = /;/) => v.split(sep).map((x) => x.trim()).filter(Boolean);

/**
 * CSV text -> { input: { company, systems }, ignored: [column names] }.
 * Row numbers in errors count the header as row 1, as a spreadsheet shows them.
 */
export function importCsv(text, { company = {} } = {}) {
  const rows = parseCsv(text);
  if (rows.length < 2) throw new Error('The file needs a header row and at least one AI system.');
  const header = rows[0];
  const fields = header.map((h) => HEADER_TO_FIELD.get(norm(h)) ?? null);
  if (!fields.includes('name')) throw new Error(`No "AI system" (name) column found. Columns: ${header.join(', ')}`);
  const ignored = header.filter((h, i) => !fields[i] && h.trim() !== '');

  const systems = rows.slice(1).map((cells, r) => {
    const sys = {};
    fields.forEach((field, c) => {
      if (!field) return;
      const raw = cells[c] ?? '';
      if (raw.trim() === '') return;
      const where = `Row ${r + 2}, column "${header[c]}"`;
      const [type] = COLUMNS[field];
      if (type === 'text') sys[field] = raw.trim();
      else if (type === 'list') sys[field] = list(raw);
      else if (type === 'keys') sys[field] = list(raw, /[;,]/).map((k) => k.toLowerCase());
      else if (type === 'bool') { const b = bool(raw, where); if (b !== undefined) sys[field] = b; }
      else if (type === 'sourcing') sys[field] = sourcing(raw, where);
      else if (type === 'scope-bool') { const b = bool(raw, where); if (b !== undefined) (sys.scope ??= {})[field] = b; }
      else if (type === 'excluded') (sys.scope ??= {}).excluded = raw.trim().toLowerCase();
    });
    if (!sys.name) throw new Error(`Row ${r + 2}: the "AI system" cell is empty`);
    if (cells.slice(header.length).some((x) => x.trim() !== '')) {
      throw new Error(`Row ${r + 2} has more cells than the header. Put lists inside one cell in quotes, or separate them with "${'; '}" in a file that uses commas.`);
    }
    return sys;
  });
  return { input: { company, systems }, ignored };
}
