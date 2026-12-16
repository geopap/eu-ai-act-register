// HTML output: a one-page AI Act register to download, print or save as PDF.
// Same data as the Markdown output; only the layout differs. No scripts, no external files.
import { fmtDate, literacyPlan, LITERACY_BASELINE, OWNERSHIP_INTRO, OVERSIGHT_NOTE, missingOwner } from './aiact.mjs';
import { LEGAL_BASIS, TIMELINE, TIER_LABEL, GENERAL_TRIGGERS, DISCOVERY } from './rules.mjs';

const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Keep "2 Dec 2027" on one line.
const nb = (s) => h(s).replace(/(\d{1,2}) ([A-Z][a-z]{2,8}) (\d{4})/g, '$1&nbsp;$2&nbsp;$3');
const BADGE = { prohibited: 'p', high: 'h', limited: 'l', minimal: 'm', 'out-of-scope': 'o' };
const monthYear = (iso) => fmtDate(iso).replace(/^\d+ (\w{3})\w* (\d{4})$/, '$1 $2');

const CSS = `
ul.check { list-style: none; padding-left: 4px; } ul.check li { margin: 4px 0; }
  * { box-sizing: border-box; margin: 0; }
  body { font: 15px/1.45 -apple-system, "Segoe UI", Inter, Helvetica, Arial, sans-serif; background: #f4f5f7; color: #111827; padding: 32px 16px; }
  main { max-width: 1120px; margin: 0 auto; display: grid; gap: 20px; }
  .card { background: #fff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 28px 30px 22px; box-shadow: 0 1px 2px rgba(0,0,0,.04); }
  h1 { font-size: 24px; letter-spacing: -.01em; }
  h2 { font-size: 18px; margin-bottom: 12px; }
  h3 { font-size: 16px; }
  .sub { color: #4b5563; margin: 6px 0 18px; }
  .muted { color: #6b7280; }
  .kpis { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 18px; }
  .kpi { border-radius: 10px; padding: 10px 14px; min-width: 150px; }
  .kpi b { display: block; font-size: 26px; line-height: 1.1; }
  .p { background: #fdecec; color: #991b1b } .h { background: #fff4e5; color: #9a3412 }
  .l { background: #eaf2ff; color: #1e40af } .m { background: #ecfdf3; color: #166534 } .o { background: #f3f4f6; color: #4b5563 }
  table { width: 100%; border-collapse: collapse; }
  th { text-align: left; font-size: 12px; text-transform: uppercase; letter-spacing: .05em; color: #6b7280; padding: 8px 10px; border-bottom: 1px solid #e5e7eb; }
  td { padding: 7px 10px; border-bottom: 1px solid #f0f1f3; vertical-align: top; }
  td span { display: block; color: #6b7280; font-size: 13px; }
  td.n { color: #9ca3af; width: 28px; } td.d { white-space: nowrap; color: #374151; } td.a { color: #374151; }
  em { font-style: normal; font-weight: 600; font-size: 13px; padding: 3px 9px; border-radius: 999px; white-space: nowrap; }
  .warn { color: #9a3412; font-weight: 600; font-style: normal; }
  .foot { margin-top: 14px; color: #6b7280; font-size: 12.5px; display: flex; justify-content: space-between; gap: 16px; }
  .sys { border-top: 1px solid #f0f1f3; padding: 16px 0 4px; }
  .sys:first-of-type { border-top: 0; padding-top: 0; }
  .sys .meta { margin: 4px 0 10px; }
  .sys h4 { font-size: 13px; text-transform: uppercase; letter-spacing: .05em; color: #6b7280; margin: 10px 0 4px; }
  ul { padding-left: 20px; } li { margin: 3px 0; }
  .ref { color: #6b7280; white-space: nowrap; }
  .log td { height: 30px; }
  .legal { font-size: 13px; color: #4b5563; }
  body.snapshot { width: 1352px; padding: 32px; }
  body.snapshot main { max-width: none; }
  @media print {
    body { background: #fff; padding: 0; font-size: 12px; }
    .card { border: 0; box-shadow: none; padding: 0 0 12px; break-inside: auto; }
    .sys, tr { break-inside: avoid; }
    .noprint { display: none; }
    @page { size: A4; margin: 14mm; }
  }
  @media (max-width: 720px) {
    .card { padding: 20px 16px; }
    th:nth-child(4), td.d { display: none; }
  }`;

function kpis(results, counts, asOf) {
  const highDates = results.filter((r) => r.tier === 'high' && r.keyDate).map((r) => r.keyDate).sort();
  const highLabel = highDates.length && highDates[0] > asOf ? `high-risk, from ${monthYear(highDates[0])}` : 'high-risk';
  const limitedNow = results.some((r) => r.tier === 'limited' && r.applies === 'Applies now');
  const tiles = [
    ['p', counts.prohibited, 'prohibited'],
    ['l', counts.limited, `transparency duties${limitedNow ? ', now' : ''}`],
    ['h', counts.high, highLabel],
    ['m', counts.minimal, 'minimal: AI literacy only'],
  ];
  if (counts['out-of-scope']) tiles.push(['o', counts['out-of-scope'], 'out of scope']);
  return `<div class="kpis">${tiles.map(([c, n, t]) => `<div class="kpi ${c}"><b>${n}</b>${h(t)}</div>`).join('')}</div>`;
}

function table(results) {
  const rows = results.map((r, i) => `
    <tr>
      <td class="n">${i + 1}</td>
      <td><b>${h(r.name)}${r.provisional ? '&nbsp;<i class="warn" title="Provisional">⚠︎</i>' : ''}</b><span>${h(r.role)}</span></td>
      <td><em class="${BADGE[r.tier]}">${h(r.tierLabel)}</em></td>
      <td class="d">${nb(r.applies)}</td>
      <td class="a">${nb(r.nextAction)}</td>
    </tr>`).join('');
  return `<table><thead><tr><th>#</th><th>AI system · role</th><th>Class</th><th>Applies</th><th>Next action</th></tr></thead><tbody>${rows}</tbody></table>`;
}

const refList = (items) => `<ul>${items.map((x) => `<li>${h(x.text)} <span class="ref">(${h(x.ref)})</span></li>`).join('')}</ul>`;

function systemDetail(r) {
  const obl = r.obligations.filter((o) => o.ref !== 'Art. 4');
  const dated = r.deadlines.filter((d) => !d.what.startsWith('AI literacy'));
  return `<section class="sys">
    <h3>${r.id ? `${h(r.id)} · ` : ''}${h(r.name)}</h3>
    <p class="meta"><em class="${BADGE[r.tier]}">${h(r.tierLabel)}</em> <span class="muted">${h(r.role)}</span>${r.provisional ? ' <span class="warn">⚠︎ provisional: open questions below</span>' : ''}</p>
    ${r.description ? `<p class="muted">${h(r.description)}</p>` : ''}
    <h4>Why</h4>${refList(r.reasons)}
    ${obl.length ? `<h4>What you must do</h4>${refList(obl)}` : ''}
    ${dated.length ? `<h4>When</h4><ul>${dated.map((d) => `<li>${h(d.what)}: ${d.status === 'Applies now' ? `applies now (since ${nb(fmtDate(d.date))})` : `from ${nb(fmtDate(d.date))}`}</li>`).join('')}</ul>` : ''}
    ${r.notes.length ? `<h4>Notes</h4><ul>${r.notes.map((n) => `<li>${h(n)}</li>`).join('')}</ul>` : ''}
    ${r.questions.length ? `<h4>Open questions</h4><ul>${r.questions.map((q) => `<li>${h(q)}</li>`).join('')}</ul>` : ''}
  </section>`;
}

const triggerList = (r) => `<ul>${r.triggers.map((t) => `<li>${h(t.short)}: <b>${h(t.becomes)}</b> <span class="ref">(${h(t.ref)})</span></li>`).join('')}</ul>`;
const missingCell = (v) => (v ? h(v) : '<span class="warn">missing</span>');

function ownershipSection(results) {
  const missing = missingOwner(results);
  const rows = results.map((r) => `<tr><td><b>${h(r.name)}</b></td><td>${missingCell(r.owner)}</td><td>${missingCell(r.canStop)}</td><td>${r.triggers.length ? triggerList(r) : '<span class="muted">General triggers only</span>'}</td></tr>`).join('');
  return `<section class="card">
    <h2>Ownership and review</h2>
    <p>${h(OWNERSHIP_INTRO)}</p>
    ${missing.length ? `<p class="warn" style="margin-top:10px">${missing.length} of ${results.length} systems have no named owner or off switch. Name them as roles.</p>` : ''}
    <table style="margin-top:12px"><thead><tr><th>AI system</th><th>Owner</th><th>Can stop it</th><th>Review when (class-changing)</th></tr></thead><tbody>${rows}</tbody></table>
    ${results.some((r) => r.tier === 'high' && r.roles.includes('deployer')) ? `<p class="muted" style="margin-top:10px">${h(OVERSIGHT_NOTE)}</p>` : ''}
    <h3 style="margin:18px 0 6px">Review every system when there is</h3><ul>${GENERAL_TRIGGERS.map((t) => `<li>${h(t)}</li>`).join('')}</ul>
  </section>`;
}

function discoverySection() {
  return `<section class="card"><h2>Have you found all your AI?</h2><p>A register is only as complete as its list. Check these sources for tools that are missing:</p><ul class="check">${DISCOVERY.map((d) => `<li>☐ ${h(d)}</li>`).join('')}</ul></section>`;
}

function literacySection(literacy) {
  if (!literacy.length) return `<section class="card"><h2>AI-literacy plan (Art. 4)</h2><p>Add the groups who use each system (<code>users</code>) to generate the plan.</p></section>`;
  const rows = literacy.map((g) => `<tr><td><b>${h(g.group)}</b></td><td>${h(g.systems.join(', '))}</td><td>${g.baselineOnly ? 'Baseline only' : h(g.needs.join('. '))}</td><td>${g.baselineOnly ? '–' : h(g.measures.join('. '))}</td></tr>`).join('');
  const log = Array.from({ length: 4 }, () => '<tr><td></td><td></td><td></td><td></td><td></td></tr>').join('');
  return `<section class="card">
    <h2>AI-literacy plan (Art. 4)</h2>
    <p>Providers and deployers must take measures to support the AI literacy of staff and others using AI on their behalf, such as contractors. No certificate, fixed course or specific level is required; an internal record is enough evidence.</p>
    <p style="margin:10px 0 14px"><b>Baseline for every group:</b> ${h(LITERACY_BASELINE.needs)}. Suggested: ${h(LITERACY_BASELINE.measures)}.</p>
    <table><thead><tr><th>Group</th><th>Systems</th><th>In addition to the baseline</th><th>Additional measures</th></tr></thead><tbody>${rows}</tbody></table>
    <h3 style="margin:18px 0 6px">Evidence log</h3>
    <p class="muted">Keep it internally. Review it when tools or roles change.</p>
    <table class="log"><thead><tr><th>Date</th><th>Group</th><th>Measure</th><th>Who took part</th><th>Next review</th></tr></thead><tbody>${log}</tbody></table>
  </section>`;
}

function legalFooter(lb) {
  return `<p class="legal"><b>Screening, not legal advice.</b> Legal basis: ${h(lb.act)}, as amended by ${h(lb.amendedBy)}, checked on ${nb(fmtDate(lb.checked))}. Confirm high-risk and prohibited results with legal counsel before deciding. Generated by eu-ai-act-register (github.com/geopap/eu-ai-act-register), rules v${h(lb.rulesVersion)}.</p>`;
}

/**
 * A complete HTML page for a register (from register()).
 * options.title overrides the heading; options.snapshot renders only the summary card at a fixed width (README image).
 */
export function registerHtml(reg, { title, snapshot = false } = {}) {
  const { company, asOf, results, counts, literacy, timeline = TIMELINE, legalBasis = LEGAL_BASIS } = reg;
  const name = company?.name ?? 'Your organisation';
  const heading = title ?? `AI Act register: ${name}`;
  const n = results.length;
  const summary = `<section class="card">
    <h1>${h(heading)}</h1>
    <p class="sub">${n} AI ${n === 1 ? 'system' : 'tools'} screened against the EU AI Act after the Digital Omnibus · as of ${nb(fmtDate(asOf))}</p>
    ${n > 1 ? kpis(results, counts, asOf) : ''}
    ${table(results)}
    ${results.some((r) => r.provisional) ? `<p class="warn" style="margin-top:10px">⚠︎ Provisional: the result depends on open questions${snapshot ? '' : ' listed below'}.</p>` : ''}
    <p class="foot"><span>Every result cites its article · plus an AI-literacy plan by role and questions for legal counsel</span><span>eu-ai-act-register · screening, not legal advice</span></p>
  </section>`;
  if (snapshot) return page(heading, summary, true);

  const act = results.filter((r) => !['minimal', 'out-of-scope'].includes(r.tier));
  const rest = results.filter((r) => ['minimal', 'out-of-scope'].includes(r.tier));
  const qs = results.flatMap((r) => r.questions.map((q) => `<li><b>${h(r.name)}:</b> ${h(q)}</li>`));
  const body = [
    summary,
    `<section class="card"><h2>Systems that need action</h2>${act.length ? act.map((r) => systemDetail(r)).join('') : '<p>None beyond AI literacy.</p>'}</section>`,
    rest.length ? `<section class="card"><h2>Minimal risk and out of scope</h2><ul>${rest.map((r) => `<li><b>${h(r.name)}</b>: ${h(r.tierLabel.toLowerCase())}. ${h(r.reasons[0]?.text ?? '')} <span class="ref">(${h(r.reasons[0]?.ref ?? '')})</span>${r.notes.length ? ` ${h(r.notes.join(' '))}` : ''}</li>`).join('')}</ul></section>` : '',
    ownershipSection(results),
    literacySection(literacy),
    qs.length ? `<section class="card"><h2>Questions for legal counsel</h2><ul>${qs.join('')}</ul></section>` : '',
    discoverySection(),
    `<section class="card"><h2>Key dates</h2><ul>${timeline.map((t) => `<li><b>${nb(fmtDate(t.date))}</b>${t.date <= asOf ? ' (applies)' : ''}: ${h(t.what)}</li>`).join('')}</ul></section>`,
    `<section class="card">${legalFooter(legalBasis)}<p class="muted noprint" style="margin-top:8px;font-size:13px">To share it as a PDF, use your browser's Print → Save as PDF.</p></section>`,
  ];
  return page(heading, body.join('\n'), false);
}

/** HTML for a single system (check mode). */
export function checkHtml(r, asOf) {
  const counts = Object.fromEntries(Object.keys(TIER_LABEL).map((t) => [t, r.tier === t ? 1 : 0]));
  return registerHtml({ company: {}, asOf, results: [r], counts, literacy: literacyPlan([r]) }, { title: `AI Act check: ${r.name}` });
}

export function page(title, body, snapshot) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${h(title)}</title>
<style>${CSS}</style>
</head>
<body${snapshot ? ' class="snapshot"' : ''}>
<main>
${body}
</main>
</body>
</html>
`;
}
