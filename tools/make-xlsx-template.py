"""Builds templates/ai-tools-template.xlsx from the column spec.

Usage: node tools/make-templates.mjs --spec | python3 tools/make-xlsx-template.py
Needs openpyxl (development only; the skill itself reads CSV and needs no Python).
"""
import json
import sys
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.datavalidation import DataValidation

spec = json.load(sys.stdin)
out = Path(__file__).resolve().parent.parent / "templates" / "ai-tools-template.xlsx"
ROWS = 200

wb = Workbook()
ws = wb.active
ws.title = "AI tools"
head_fill = PatternFill("solid", fgColor="111827")
req_fill = PatternFill("solid", fgColor="1E40AF")
for c, (header, kind, help_text) in enumerate(zip(spec["headers"], spec["types"], spec["help"]), start=1):
    cell = ws.cell(row=1, column=c, value=header)
    cell.font = Font(bold=True, color="FFFFFF")
    cell.fill = req_fill if header in ("AI system", "Who built it") else head_fill
    cell.alignment = Alignment(wrap_text=True, vertical="top")
    width = 34 if kind in ("text", "list", "keys") else 16
    if header in ("What it does", "Notes", "Open questions"):
        width = 48
    ws.column_dimensions[cell.column_letter].width = width
    col = cell.column_letter
    rng = f"{col}2:{col}{ROWS + 1}"
    if kind in ("bool", "scope-bool"):
        dv = DataValidation(type="list", formula1='"yes,no"', allow_blank=True)
    elif kind == "sourcing":
        # Labels contain commas, so the list lives on a hidden sheet.
        dv = DataValidation(type="list", formula1="=Lists!$A$1:$A$4", allow_blank=True)
    elif kind == "excluded":
        dv = DataValidation(type="list", formula1='"military,research,personal"', allow_blank=True)
    else:
        dv = DataValidation(allow_blank=True)
    dv.promptTitle = header[:32]
    dv.prompt = help_text[:255]
    dv.showInputMessage = True
    if kind in ("bool", "scope-bool", "sourcing", "excluded"):
        dv.error = "Choose a value from the list."
        dv.showErrorMessage = True
    ws.add_data_validation(dv)
    dv.add(rng)
ws.row_dimensions[1].height = 48
ws.freeze_panes = "C2"

lists = wb.create_sheet("Lists")
for i, label in enumerate(spec["sourcing"], start=1):
    lists.cell(row=i, column=1, value=label)
lists.sheet_state = "hidden"

guide = wb.create_sheet("How to fill it in")
guide.column_dimensions["A"].width = 44
guide.column_dimensions["B"].width = 22
guide.column_dimensions["C"].width = 110
rows = [
    ("EU AI Act register: AI tools template", "", ""),
    ("One row per AI system. Only \"AI system\" and \"Who built it\" are required; leave a cell empty when it does not apply.", "", ""),
    ("Describe the use, not just the tool: the same tool can be minimal risk for drafting emails and high-risk for ranking job applicants.", "", ""),
    ("Write roles and teams, never names or e-mail addresses. Columns the screening does not know are ignored.", "", ""),
    ("Save as CSV (File > Save as > CSV) and give it to the eu-ai-act-register skill, or upload this file in the Claude app.", "", ""),
    ("", "", ""),
    ("Column", "", "How to fill it in"),
]
rows += [(h, "", t) for h, t in zip(spec["headers"], spec["help"])]
for title, items in spec["keys"].items():
    rows += [("", "", ""), (f"Keys for \"{title}\"", "Article", "Meaning")]
    rows += [(k["key"], k["ref"], k["label"]) for k in items]
rows += [("", "", ""), ("Screening, not legal advice. github.com/geopap/eu-ai-act-register", "", "")]
for r, values in enumerate(rows, start=1):
    for c, v in enumerate(values, start=1):
        cell = guide.cell(row=r, column=c, value=v)
        cell.alignment = Alignment(wrap_text=True, vertical="top")
        if r == 1:
            cell.font = Font(bold=True, size=14)
        elif values[1] in ("", "Article") and values[2] in ("How to fill it in", "Meaning"):
            cell.font = Font(bold=True)

find = wb.create_sheet("Find your AI tools", 1)
find.column_dimensions["A"].width = 6
find.column_dimensions["B"].width = 120
find.cell(row=1, column=2, value="Have you found all your AI tools? Check these sources before you screen.").font = Font(bold=True, size=14)
for i, item in enumerate(spec["discovery"], start=3):
    find.cell(row=i, column=1, value="☐")
    c = find.cell(row=i, column=2, value=item)
    c.alignment = Alignment(wrap_text=True, vertical="top")

wb.save(out)
print(f"Wrote {out.relative_to(out.parent.parent)}")
