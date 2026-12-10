// Renders the example register as an HTML page for the README image.
// Usage: node tools/render-image.mjs > /tmp/register.html, then screenshot it (for example with headless Chrome at --window-size=1352,1040).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { register, fmtDate } from '../scripts/aiact.mjs';

const input = JSON.parse(readFileSync(fileURLToPath(new URL('../examples/company-register.json', import.meta.url)), 'utf8'));
const reg = register(input, { asOf: process.argv[2] ?? '2026-11-28' });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cls = { prohibited: 'p', high: 'h', limited: 'l', minimal: 'm', 'out-of-scope': 'o' };

const rows = reg.results.map((r, i) => `
  <tr>
    <td class="n">${i + 1}</td>
    <td><b>${esc(r.name)}</b><span>${esc(r.role)}</span></td>
    <td><em class="${cls[r.tier]}">${esc(r.tierLabel)}</em></td>
    <td class="d">${esc(r.applies)}</td>
    <td class="a">${esc(r.nextAction).replace(/(\d+) (\w{3}) (\d{4})/g, '$1&nbsp;$2&nbsp;$3')}</td>
  </tr>`).join('');

const c = reg.counts;
console.log(`<!doctype html><html><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; margin: 0; }
  body { font: 15px/1.4 -apple-system, "Segoe UI", Inter, Helvetica, Arial, sans-serif; background: #f4f5f7; color: #111827; padding: 32px; width: 1352px; }
  .card { background: #fff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 28px 30px 22px; box-shadow: 0 1px 2px rgba(0,0,0,.04); }
  h1 { font-size: 24px; letter-spacing: -.01em; }
  .sub { color: #4b5563; margin: 6px 0 18px; }
  .kpis { display: flex; gap: 10px; margin-bottom: 18px; }
  .kpi { border-radius: 10px; padding: 10px 14px; min-width: 150px; }
  .kpi b { display: block; font-size: 26px; line-height: 1.1; }
  .kpi.p { background: #fdecec; color: #991b1b } .kpi.h { background: #fff4e5; color: #9a3412 }
  .kpi.l { background: #eaf2ff; color: #1e40af } .kpi.m { background: #ecfdf3; color: #166534 }
  table { width: 100%; border-collapse: collapse; }
  th { text-align: left; font-size: 12px; text-transform: uppercase; letter-spacing: .05em; color: #6b7280; padding: 8px 10px; border-bottom: 1px solid #e5e7eb; }
  td { padding: 7px 10px; border-bottom: 1px solid #f0f1f3; vertical-align: top; }
  td span { display: block; color: #6b7280; font-size: 13px; }
  td.n { color: #9ca3af; width: 28px; } td.d { white-space: nowrap; color: #374151; } td.a { color: #374151; }
  em { font-style: normal; font-weight: 600; font-size: 13px; padding: 3px 9px; border-radius: 999px; white-space: nowrap; }
  em.p { background: #fdecec; color: #991b1b } em.h { background: #fff4e5; color: #9a3412 }
  em.l { background: #eaf2ff; color: #1e40af } em.m { background: #ecfdf3; color: #166534 } em.o { background: #f3f4f6; color: #4b5563 }
  .foot { margin-top: 14px; color: #6b7280; font-size: 12.5px; display: flex; justify-content: space-between; }
</style></head><body><div class="card">
  <h1>AI Act register: ${esc(reg.company.name)}</h1>
  <p class="sub">12 AI tools screened against the EU AI Act after the Digital Omnibus · as of ${esc(fmtDate(reg.asOf))}</p>
  <div class="kpis">
    <div class="kpi p"><b>${c.prohibited}</b>prohibited</div>
    <div class="kpi l"><b>${c.limited}</b>transparency duties, now</div>
    <div class="kpi h"><b>${c.high}</b>high-risk, from Dec 2027</div>
    <div class="kpi m"><b>${c.minimal}</b>minimal: AI literacy only</div>
  </div>
  <table><thead><tr><th>#</th><th>AI system · role</th><th>Class</th><th>Applies</th><th>Next action</th></tr></thead><tbody>${rows}</tbody></table>
  <p class="foot"><span>Every result cites its article · plus an AI-literacy plan by role and questions for legal counsel</span><span>eu-ai-act-register · screening, not legal advice</span></p>
</div></body></html>`);
