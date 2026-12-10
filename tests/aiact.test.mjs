// One test per rule. Run: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { classify, register, registerMarkdown, checkMarkdown, literacyPlan, validate } from '../scripts/aiact.mjs';
import { PROHIBITED, ANNEX_III, TRANSPARENCY, DEROGATIONS, TIMELINE, LEGAL_BASIS } from '../scripts/rules.mjs';

const AS_OF = '2026-11-28';
const base = { name: 'Test system', sourcing: 'vendor' };
const c = (patch, opts = {}) => classify({ ...base, ...patch }, { asOf: AS_OF, ...opts });
const refs = (r) => r.obligations.map((o) => o.ref);
const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));

// ---------- rules data ----------
test('rules: unique keys, every entry cites an article, timeline in date order', () => {
  for (const list of [PROHIBITED, ANNEX_III, TRANSPARENCY, DEROGATIONS]) {
    assert.equal(new Set(list.map((x) => x.key)).size, list.length);
    assert.ok(list.every((x) => /^(Art\.|Annex)/.test(x.ref)));
  }
  assert.equal(PROHIBITED.length, 10, 'eight original prohibitions plus (ba) and (bb)');
  const dates = TIMELINE.map((t) => t.date);
  assert.deepEqual(dates, [...dates].sort());
  assert.match(LEGAL_BASIS.amendedBy, /2026\/1744/);
});

// ---------- prohibited ----------
test('every prohibited practice stops the system, whatever else is true', () => {
  for (const p of PROHIBITED) {
    const r = c({ prohibited: [p.key], annexIII: ['credit'], transparency: ['deepfake'] });
    assert.equal(r.tier, 'prohibited', p.key);
    assert.ok(refs(r).includes('Art. 99(3)'));
  }
});

test('new Omnibus prohibitions apply from 2 December 2026, the original ones already apply', () => {
  assert.equal(c({ prohibited: ['intimate-imagery'] }).applies, 'From 2 Dec 2026');
  assert.equal(classify({ ...base, prohibited: ['csam'] }, { asOf: '2026-12-02' }).applies, 'Applies now');
  assert.equal(c({ prohibited: ['emotion-workplace'] }).applies, 'Applies now');
  assert.match(c({ prohibited: ['intimate-imagery'] }).nextAction, /before 2 Dec 2026/);
});

// ---------- high-risk ----------
test('Annex III use is high-risk from 2 December 2027; Annex I products from 2 August 2028', () => {
  const a3 = c({ annexIII: ['recruitment'] });
  assert.equal(a3.tier, 'high');
  assert.equal(a3.keyDate, '2027-12-02');
  const a1 = c({ annexI: true });
  assert.equal(a1.tier, 'high');
  assert.equal(a1.keyDate, '2028-08-02');
  assert.ok(a1.questions.some((q) => /safety function/.test(q)), 'amended safety-component definition is raised');
});

test('provider and deployer of a high-risk system get different obligations', () => {
  const dep = c({ annexIII: ['credit'] });
  const prov = c({ annexIII: ['credit'], sourcing: 'in-house', usedInternally: false });
  assert.ok(refs(dep).includes('Art. 26(2)') && !refs(dep).includes('Art. 17'));
  assert.ok(refs(prov).includes('Art. 17') && !refs(prov).includes('Art. 26(2)'));
  assert.deepEqual(c({ annexIII: ['credit'], sourcing: 'in-house' }).roles, ['provider', 'deployer']);
});

test('deployer extras: workers informed for employment uses, FRIA for credit, insurance and public bodies', () => {
  assert.ok(refs(c({ annexIII: ['recruitment'] })).includes('Art. 26(7)'));
  assert.ok(refs(c({ annexIII: ['credit'] })).includes('Art. 27'));
  assert.ok(refs(c({ annexIII: ['insurance'] })).includes('Art. 27'));
  assert.ok(!refs(c({ annexIII: ['recruitment'] })).includes('Art. 27'));
  const pub = c({ annexIII: ['public-benefits'], publicAuthority: true });
  assert.ok(refs(pub).includes('Art. 27') && refs(pub).includes('Art. 26(8), 49(3)'));
  assert.ok(pub.deadlines.some((d) => d.date === '2030-08-02'));
  assert.ok(!refs(c({ annexIII: ['critical-infra'], publicAuthority: true })).includes('Art. 27'), 'no FRIA for critical infrastructure (Art. 27(1))');
});

test('Art. 6(3) exception: available without profiling, never with profiling', () => {
  const ok = c({ annexIII: ['education'], derogation: 'preparatory' });
  assert.equal(ok.tier, 'minimal');
  assert.equal(ok.derogation, 'Art. 6(3)(d)');
  assert.ok(refs(ok).includes('Art. 6(4)') && refs(ok).includes('Art. 49(2)'));
  assert.match(ok.nextAction, /Document the Art\. 6\(3\) assessment/);
  const no = c({ annexIII: ['education'], derogation: 'preparatory', profiling: true });
  assert.equal(no.tier, 'high');
  assert.ok(no.reasons.some((x) => x.ref === 'Art. 6(3), last subparagraph'));
});

test('substantially modifying a vendor high-risk system makes you its provider', () => {
  const r = c({ annexIII: ['recruitment'], sourcing: 'vendor-modified' });
  assert.deepEqual(r.roles, ['provider', 'deployer']);
  assert.ok(r.reasons.some((x) => /Art\. 25\(1\)/.test(x.ref)));
  assert.ok(refs(r).includes('Art. 43, 47, 48'));
  assert.deepEqual(c({ sourcing: 'vendor-modified' }).roles, ['deployer'], 'not high-risk: stays deployer');
});

// ---------- transparency ----------
test('transparency duties follow the role: chatbot disclosure is the provider’s, deep-fake labels the deployer’s', () => {
  const vendorBot = c({ transparency: ['interaction'] });
  assert.equal(vendorBot.tier, 'minimal');
  assert.ok(vendorBot.notes.some((n) => /provider’s duty/.test(n)));
  const ownBot = c({ transparency: ['interaction'], sourcing: 'in-house' });
  assert.equal(ownBot.tier, 'limited');
  assert.equal(ownBot.applies, 'Applies now');
  const deepfake = c({ transparency: ['deepfake'] });
  assert.equal(deepfake.tier, 'limited');
  assert.ok(refs(deepfake).includes('Art. 50(4)'));
});

test('transparency also applies on top of high-risk, and legacy generative systems get until 2 December 2026', () => {
  const r = c({ annexIII: ['recruitment'], transparency: ['emotion'] });
  assert.equal(r.tier, 'high');
  assert.ok(refs(r).includes('Art. 50(3)'));
  const legacy = c({ sourcing: 'own-name', transparency: ['synthetic'], genAiMarketedBefore2026: true });
  assert.ok(legacy.deadlines.some((d) => d.date === '2026-12-02' && /before 2 August 2026/.test(d.what)));
});

// ---------- scope ----------
test('territorial scope: a non-EU company is in scope only when it sells into the EU or its output is used there', () => {
  const swissInternal = c({}, { company: { euEstablished: false } });
  assert.equal(swissInternal.tier, 'out-of-scope');
  assert.ok(swissInternal.questions.some((q) => /used in the EU/.test(q)));
  assert.ok(!refs(swissInternal).includes('Art. 4'), 'no literacy duty out of scope');
  const swissOutput = c({ annexIII: ['credit'], scope: { outputUsedInEu: true } }, { company: { euEstablished: false } });
  assert.equal(swissOutput.tier, 'high');
  assert.ok(swissOutput.reasons.some((x) => x.ref === 'Art. 2(1)(c)'));
  const swissSells = c({ sourcing: 'own-name', scope: { placedOnEuMarket: true }, annexIII: ['recruitment'] }, { company: { euEstablished: false } });
  assert.ok(swissSells.reasons.some((x) => x.ref === 'Art. 2(1)(a)'));
  assert.ok(swissSells.notes.some((n) => /authorised representative/.test(n)));
});

test('material exclusions: military, research-only and personal use are outside the Act', () => {
  for (const [ex, ref] of [['military', 'Art. 2(3)'], ['research', 'Art. 2(6)'], ['personal', 'Art. 2(10)']]) {
    const r = c({ scope: { excluded: ex }, annexIII: ['recruitment'] });
    assert.equal(r.tier, 'out-of-scope');
    assert.equal(r.reasons[0].ref, ref);
  }
});

// ---------- AI literacy ----------
test('AI literacy applies to every system in scope, including minimal risk', () => {
  for (const r of [c({}), c({ annexIII: ['credit'] }), c({ prohibited: ['social-scoring'] })]) assert.ok(refs(r).includes('Art. 4'));
});

test('literacy plan: oversight training for high-risk users, provider training for builders, baseline for the rest', () => {
  const plan = literacyPlan([
    c({ name: 'CV tool', annexIII: ['recruitment'], users: ['HR'] }),
    c({ name: 'Own bot', sourcing: 'in-house', transparency: ['interaction'], users: ['Service'], builders: ['Data team'] }),
    c({ name: 'Voice clone', transparency: ['deepfake'], users: ['Comms'] }),
    c({ name: 'Banned', prohibited: ['emotion-workplace'], users: ['Leads'] }),
  ]);
  const g = (name) => plan.find((x) => x.group === name);
  assert.ok(g('HR').oversight && /not sufficient/.test(g('HR').measures.join(' ')));
  assert.ok(g('Data team').builder);
  assert.ok(g('Service').baselineOnly);
  assert.ok(g('Comms').labelling && g('Comms').measures.length > 0);
  assert.equal(g('Leads'), undefined, 'no training plan for a prohibited system');
  assert.equal(plan[0].group, 'HR', 'oversight groups first');
});

// ---------- validation and output ----------
test('invalid input is rejected with the list of valid keys', () => {
  assert.match(validate({ name: 'x', sourcing: 'vendor', annexIII: ['hr'] }).join(), /unknown annexIII key "hr"\. Valid: biometric/);
  assert.match(validate({ name: 'x', sourcing: 'bought' }).join(), /sourcing/);
  assert.throws(() => c({ prohibited: ['nope'] }), /unknown prohibited key/);
});

test('register sorts by urgency and counts by class; same input gives the same output', () => {
  const input = JSON.parse(readFileSync(path('examples/company-register.json'), 'utf8'));
  const reg = register(input, { asOf: AS_OF });
  assert.deepEqual(reg.results.map((r) => r.tier).slice(0, 6), ['prohibited', 'limited', 'limited', 'high', 'high', 'high']);
  assert.deepEqual([reg.counts.prohibited, reg.counts.high, reg.counts.limited, reg.counts.minimal], [1, 3, 2, 6]);
  assert.equal(JSON.stringify(register(input, { asOf: AS_OF })), JSON.stringify(reg));
});

test('every output carries the disclaimer and the dated legal basis', () => {
  const input = JSON.parse(readFileSync(path('examples/company-register.json'), 'utf8'));
  const md = registerMarkdown(register(input, { asOf: AS_OF }));
  assert.match(md, /Screening, not legal advice/);
  assert.match(md, /2026\/1744/);
  assert.match(checkMarkdown(c({ annexIII: ['credit'] }), AS_OF), /Screening, not legal advice/);
});

test('committed examples match what the script generates', () => {
  const pairs = [['company-register', 'register'], ['cv-screening', 'check'], ['customer-chatbot', 'check'], ['swiss-company', 'register']];
  for (const [name, mode] of pairs) {
    const jsonPath = path(`examples/${name}.json`);
    const mdPath = path(`examples/${name}.md`);
    if (!existsSync(jsonPath) || !existsSync(mdPath)) continue;
    const input = JSON.parse(readFileSync(jsonPath, 'utf8'));
    const generated = mode === 'register'
      ? registerMarkdown(register(input, { asOf: AS_OF }))
      : checkMarkdown(classify(input.system ?? input, { asOf: AS_OF, company: input.company ?? {} }), AS_OF);
    assert.equal(readFileSync(mdPath, 'utf8').trim(), generated.trim(), `${name}.md is out of date: regenerate it`);
  }
});

test('SKILL.md frontmatter fits the Claude app limits (name <= 64, description <= 200)', async () => {
  const { readFileSync } = await import('node:fs');
  const md = readFileSync(new URL('../SKILL.md', import.meta.url), 'utf8');
  const name = md.match(/^name: (.*)$/m)[1];
  const desc = md.match(/^description: (.*)$/m)[1];
  assert.ok(name.length <= 64, `name is ${name.length} characters`);
  assert.ok(desc.length <= 200, `description is ${desc.length} characters`);
  assert.match(name, /^[a-z0-9-]+$/);
  assert.ok(!/: |#/.test(desc), 'description must be a plain YAML scalar (no ": " or "#")');
});

test('HTML register: one self-contained page with every system, the details, literacy plan and legal basis', async () => {
  const { registerHtml } = await import('../scripts/html.mjs');
  const input = JSON.parse(readFileSync(fileURLToPath(new URL('../examples/company-register.json', import.meta.url)), 'utf8'));
  const reg = register(input, { asOf: '2026-11-28' });
  const html = registerHtml(reg);
  assert.match(html, /^<!doctype html>/);
  for (const r of reg.results) assert.ok(html.includes(r.name.replace(/&/g, '&amp;')), r.name);
  for (const s of ['Systems that need action', 'AI-literacy plan (Art. 4)', 'Evidence log', 'Key dates', 'Screening, not legal advice', 'checked on 28&nbsp;November&nbsp;2026']) assert.ok(html.includes(s), s);
  assert.ok(html.includes(`<b>${reg.counts.high}</b>high-risk, from Dec 2027`));
  // Self-contained: no scripts and no external resources.
  assert.ok(!/<script/i.test(html));
  assert.ok(!/(src|href)=["']?https?:/i.test(html));
  // Snapshot for the README image: summary only.
  const snap = registerHtml(reg, { snapshot: true });
  assert.ok(!snap.includes('Systems that need action'));
  assert.ok(snap.includes('class="snapshot"'));
});

test('HTML escapes user text, and check mode has no count tiles', async () => {
  const { registerHtml, checkHtml } = await import('../scripts/html.mjs');
  const sys = { name: '<img src=x onerror=alert(1)> Bot', description: '"quoted" & <b>', sourcing: 'vendor', users: ['Staff'] };
  const html = registerHtml(register({ company: { name: 'A & B <AG>' }, systems: [sys, { name: 'Other', sourcing: 'vendor' }] }, { asOf: '2026-11-28' }));
  assert.ok(!html.includes('<img src=x'));
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt; Bot'));
  assert.ok(html.includes('A &amp; B &lt;AG&gt;'));
  const one = checkHtml(classify(sys, { asOf: '2026-11-28' }), '2026-11-28');
  assert.ok(one.includes('AI Act check: &lt;img'));
  assert.ok(!one.includes('class="kpis"'));
});

test('CLI writes HTML with --html --out, and rejects --json with --html', async () => {
  const { execFileSync } = await import('node:child_process');
  const { mkdtempSync, rmSync } = await import('node:fs');
  const { join } = await import('node:path');
  const { tmpdir } = await import('node:os');
  const dir = mkdtempSync(join(tmpdir(), 'aiact-'));
  const script = fileURLToPath(new URL('../scripts/aiact.mjs', import.meta.url));
  const ex = fileURLToPath(new URL('../examples/cv-screening.json', import.meta.url));
  const out = join(dir, 'check.html');
  const msg = execFileSync('node', [script, 'check', ex, '--as-of', '2026-11-28', '--html', '--out', out], { encoding: 'utf8' });
  assert.match(msg, /Wrote /);
  assert.match(readFileSync(out, 'utf8'), /AI Act check: CV screening in recruiting/);
  assert.throws(() => execFileSync('node', [script, 'check', ex, '--json', '--html'], { stdio: 'pipe' }));
  rmSync(dir, { recursive: true });
});
