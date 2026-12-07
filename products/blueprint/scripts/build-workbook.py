#!/usr/bin/env python3
"""
build-workbook.py: Zero-dependency OOXML (.xlsx) workbook generator for
GenCreator Studio & Income Kit (v4.2.0).

Reads recurring-payer-catalog.csv and builds a 5-sheet Excel workbook with
live formulas, frozen headers, number formats, and OWASP formula-injection
protection using Python standard library only (zipfile + xml).

Output:
  products/blueprint/dist/gencreator-income-workbook.xlsx
"""

from __future__ import annotations

import csv
import re
import xml.etree.ElementTree as ET
import zipfile
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any
from xml.sax.saxutils import escape

SCRIPT_DIR = Path(__file__).resolve().parent
BLUEPRINT_DIR = SCRIPT_DIR.parent
CSV_PATH = BLUEPRINT_DIR / "recurring-payer-catalog.csv"
OUT_XLSX = BLUEPRINT_DIR / "dist" / "gencreator-income-workbook.xlsx"

FORMULA_PREFIXES = ("=", "+", "-", "@", "\t", "\r", "\n")
INVALID_SHEET_RE = re.compile(r"[\[\]:*?/\\]")
FIXED_ZIP_DT = (2026, 12, 7, 0, 0, 0)

STYLES = {
    "body": 0,
    "header": 1,
    "currency": 2,
    "percent": 3,
    "integer": 4,
    "decimal": 5,
    "section": 6,
    "bold": 7,
}


@dataclass(frozen=True)
class Formula:
    expr: str

    def clean(self) -> str:
        s = self.expr.strip()
        return s[1:] if s.startswith("=") else s


@dataclass(frozen=True)
class Cell:
    value: Any
    style: str = "body"


@dataclass
class Sheet:
    name: str
    headers: list[str]
    rows: list[list[Any]]
    widths: list[float] = field(default_factory=list)
    freeze_header: bool = True
    auto_filter: bool = True


def col_letter(idx: int) -> str:
    out = []
    n = idx
    while n > 0:
        n, rem = divmod(n - 1, 26)
        out.append(chr(65 + rem))
    return "".join(reversed(out))


def safe_sheet_name(raw: str) -> str:
    cleaned = INVALID_SHEET_RE.sub("-", raw).strip().strip("'")
    return (cleaned or "Sheet")[:31]


def safe_text(val: str) -> str:
    if not val:
        return val
    if val.startswith(FORMULA_PREFIXES) or val.lstrip(" ").startswith(FORMULA_PREFIXES):
        return "'" + val
    return val


class OoxmlBuilder:
    def __init__(self) -> None:
        self.sheets: list[Sheet] = []
        self.strings: list[str] = []
        self.str_map: dict[str, int] = {}
        self.str_refs = 0

    def add_sheet(self, sheet: Sheet) -> None:
        self.sheets.append(sheet)

    def _intern(self, text: str) -> int:
        s = safe_text(text)
        self.str_refs += 1
        if s not in self.str_map:
            self.str_map[s] = len(self.strings)
            self.strings.append(s)
        return self.str_map[s]

    def _cell_xml(self, coord: str, raw: Any, default_style: str = "body") -> str:
        style_name = default_style
        val = raw
        if isinstance(raw, Cell):
            val = raw.value
            style_name = raw.style
        sid = STYLES.get(style_name, 0)

        if isinstance(val, Formula):
            return f'<c r="{coord}" s="{sid}"><f>{escape(val.clean())}</f></c>'
        if val is None or val == "":
            return f'<c r="{coord}" s="{sid}"/>'
        if isinstance(val, bool):
            return f'<c r="{coord}" s="{sid}" t="b"><v>{1 if val else 0}</v></c>'
        if isinstance(val, (int, float)):
            return f'<c r="{coord}" s="{sid}" t="n"><v>{val}</v></c>'
        idx = self._intern(str(val))
        return f'<c r="{coord}" s="{sid}" t="s"><v>{idx}</v></c>'

    def _sheet_xml(self, sheet: Sheet) -> str:
        col_count = max(len(sheet.headers), max((len(r) for r in sheet.rows), default=0), 1)
        widths = list(sheet.widths)
        while len(widths) < col_count:
            widths.append(20.0)
        cols = "\n".join(
            f'    <col min="{i}" max="{i}" width="{widths[i - 1]:.1f}" customWidth="1"/>'
            for i in range(1, col_count + 1)
        )
        views = ""
        if sheet.freeze_header and sheet.headers:
            views = (
                "  <sheetViews>\n"
                '    <sheetView workbookViewId="0">\n'
                '      <pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>\n'
                "    </sheetView>\n"
                "  </sheetViews>\n"
            )
        rows_xml = []
        rnum = 1
        if sheet.headers:
            hdr = "".join(self._cell_xml(f"{col_letter(c)}{rnum}", h, "header") for c, h in enumerate(sheet.headers, 1))
            rows_xml.append(f'    <row r="{rnum}" ht="24" customHeight="1">{hdr}</row>')
            rnum += 1
        for row in sheet.rows:
            cells = "".join(self._cell_xml(f"{col_letter(c)}{rnum}", cell) for c, cell in enumerate(row, 1))
            rows_xml.append(f'    <row r="{rnum}">{cells}</row>')
            rnum += 1
        max_row = max(rnum - 1, 1)
        af = f'  <autoFilter ref="A1:{col_letter(len(sheet.headers))}{max_row}"/>\n' if (sheet.auto_filter and sheet.headers) else ""
        return (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
            '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">\n'
            + views
            + "  <cols>\n"
            + cols
            + "\n  </cols>\n"
            "  <sheetData>\n"
            + "\n".join(rows_xml)
            + "\n  </sheetData>\n"
            + af
            + "</worksheet>\n"
        )

    def _styles_xml(self) -> str:
        return (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
            '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">\n'
            '  <numFmts count="2">\n'
            '    <numFmt numFmtId="164" formatCode="$#,##0.00"/>\n'
            '    <numFmt numFmtId="165" formatCode="0.00"/>\n'
            '  </numFmts>\n'
            '  <fonts count="3">\n'
            '    <font><sz val="11"/><color rgb="FF0F172A"/><name val="Calibri"/></font>\n'
            '    <font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>\n'
            '    <font><b/><sz val="11"/><color rgb="FF0F172A"/><name val="Calibri"/></font>\n'
            '  </fonts>\n'
            '  <fills count="4">\n'
            '    <fill><patternFill patternType="none"/></fill>\n'
            '    <fill><patternFill patternType="gray125"/></fill>\n'
            '    <fill><patternFill patternType="solid"><fgColor rgb="FF0F172A"/></patternFill></fill>\n'
            '    <fill><patternFill patternType="solid"><fgColor rgb="FFE2E8F0"/></patternFill></fill>\n'
            '  </fills>\n'
            '  <borders count="2">\n'
            '    <border><left/><right/><top/><bottom/><diagonal/></border>\n'
            '    <border><left/><right/><top/><bottom style="thin"><color rgb="FFCBD5E1"/></bottom><diagonal/></border>\n'
            '  </borders>\n'
            '  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>\n'
            '  <cellXfs count="8">\n'
            '    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>\n'
            '    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>\n'
            '    <xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>\n'
            '    <xf numFmtId="10" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>\n'
            '    <xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>\n'
            '    <xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>\n'
            '    <xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>\n'
            '    <xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>\n'
            '  </cellXfs>\n'
            '  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>\n'
            '  <dxfs count="0"/>\n'
            '</styleSheet>\n'
        )

    def write(self, out_path: Path) -> None:
        self.strings.clear()
        self.str_map.clear()
        self.str_refs = 0

        rendered = [(f"xl/worksheets/sheet{i}.xml", self._sheet_xml(s)) for i, s in enumerate(self.sheets, 1)]
        overrides = [
            '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.workbook.main+xml"/>',
            '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>',
            '<Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>',
        ] + [
            f'<Override PartName="/xl/worksheets/sheet{i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
            for i in range(1, len(self.sheets) + 1)
        ]
        content_types = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
            '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n'
            '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n'
            '  <Default Extension="xml" ContentType="application/xml"/>\n'
            + "\n".join(f"  {o}" for o in overrides)
            + "\n</Types>\n"
        )
        root_rels = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n'
            '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>\n'
            "</Relationships>\n"
        )
        sheet_tags = "\n".join(
            f'    <sheet name="{escape(safe_sheet_name(s.name))}" sheetId="{i}" r:id="rId{i}"/>'
            for i, s in enumerate(self.sheets, 1)
        )
        workbook_xml = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
            '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
            'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n'
            f"  <sheets>\n{sheet_tags}\n  </sheets>\n</workbook>\n"
        )
        n = len(self.sheets)
        wb_rels_items = [
            f'  <Relationship Id="rId{i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet{i}.xml"/>'
            for i in range(1, n + 1)
        ] + [
            f'  <Relationship Id="rId{n + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>',
            f'  <Relationship Id="rId{n + 2}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>',
        ]
        wb_rels = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n'
            + "\n".join(wb_rels_items)
            + "\n</Relationships>\n"
        )
        sst_items = []
        for s in self.strings:
            pres = ' xml:space="preserve"' if (s.startswith(" ") or s.endswith(" ")) else ""
            sst_items.append(f"  <si><t{pres}>{escape(s)}</t></si>")
        sst = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
            f'<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="{self.str_refs}" uniqueCount="{len(self.strings)}">\n'
            + "\n".join(sst_items)
            + ("\n" if sst_items else "")
            + "</sst>\n"
        )

        parts = [
            ("[Content_Types].xml", content_types),
            ("_rels/.rels", root_rels),
            ("xl/_rels/workbook.xml.rels", wb_rels),
            ("xl/workbook.xml", workbook_xml),
            ("xl/styles.xml", self._styles_xml()),
            ("xl/sharedStrings.xml", sst),
            *rendered,
        ]
        out_path.parent.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(out_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
            for arc, text in parts:
                zi = zipfile.ZipInfo(filename=arc, date_time=FIXED_ZIP_DT)
                zi.compress_type = zipfile.ZIP_DEFLATED
                zi.external_attr = 0o644 << 16
                zf.writestr(zi, text.encode("utf-8"))


def build_workbook() -> Path:
    with CSV_PATH.open("r", encoding="utf-8", newline="") as f:
        catalog_rows = list(csv.DictReader(f))
    if len(catalog_rows) != 19:
        raise RuntimeError(f"Expected 19 catalog rows, got {len(catalog_rows)}")

    wb = OoxmlBuilder()

    # Sheet 1: Overview & ReadMe
    wb.add_sheet(
        Sheet(
            name="Overview & ReadMe",
            headers=["Section / Metric", "Value / Formula", "Notes & Guardrails"],
            widths=[34, 24, 68],
            rows=[
                [Cell("Product", "bold"), "GenCreator Studio & Income Kit", "Version 4.2.0 (released 2026-12-07), personal commercial license"],
                [Cell("Price Band", "bold"), "$67 Core / $99 Studio", "Self-serve band ($19-$149); 30-day no-questions refund"],
                [Cell("Checkout Rails", "bold"), "Whop / Polar.sh", "Whop live bridge for creator downloadable kits; Polar.sh primary for verified repo kits"],
                [Cell("Total Partner Rows", "bold"), Cell(Formula("COUNTA('19-Row Partner Catalog'!A2:A20)"), "integer"), "Live count from 19-Row Partner Catalog sheet"],
                [Cell("Enroll-Ready Partners", "bold"), Cell(Formula("COUNTIF('19-Row Partner Catalog'!M2:M20,\"enroll\")"), "integer"), "Active recurring programs with published cookie window"],
                [Cell("Watch / Verify Partners", "bold"), Cell(Formula("COUNTIF('19-Row Partner Catalog'!M2:M20,\"watch\")"), "integer"), "One-time bounties or unconfirmed cookie windows"],
                [Cell("Skip / Non-Cash Baselines", "bold"), Cell(Formula("COUNTIF('19-Row Partner Catalog'!M2:M20,\"skip\")"), "integer"), "Closed or credit-only programs kept for recommendation honesty"],
                [Cell("Core $67 Net / Sale", "bold"), Cell(Formula("'Unit Economics Model'!B10"), "currency"), "After 5% refund reserve and $4.00 MoR/fulfillment cost (scenario input)"],
                [Cell("Studio $99 Net / Sale", "bold"), Cell(Formula("'Unit Economics Model'!C10"), "currency"), "After 5% refund reserve and $5.50 MoR/fulfillment cost (scenario input)"],
                [Cell("Commercial Disclosure", "bold"), "Required inline", "Place explicit affiliate disclosure above the first compensated link on every public page"],
                [Cell("Scenario Disclaimer", "bold"), "Arithmetic only", "Unit Economics Model calculates scenarios under named assumptions, never income guarantees"],
            ],
        )
    )

    # Sheet 2: 19-Row Partner Catalog
    cat_headers = [
        "slug", "tool_name", "category", "program_status", "commission_terms",
        "recurring_window", "cookie_days", "network", "non_affiliate_alternative",
        "verified_at", "primary_source_url", "drift_risk_note", "actionability",
    ]
    cat_sheet_rows = []
    for idx, r in enumerate(catalog_rows, start=2):
        cookie_raw = r["cookie_days"].strip()
        cookie_val: Any = int(cookie_raw) if cookie_raw.isdigit() else cookie_raw
        action_formula = Formula(
            f'IF(D{idx}="closed-to-new","skip",IF(AND(D{idx}="active",F{idx}<>"one-time",ISNUMBER(G{idx}),G{idx}>0),"enroll","watch"))'
        )
        cat_sheet_rows.append([
            r["slug"], r["tool_name"], r["category"], r["program_status"],
            r["commission_terms"], r["recurring_window"], cookie_val, r["network"],
            r["non_affiliate_alternative"], r["verified_at"], r["primary_source_url"],
            r["drift_risk_note"], Cell(action_formula, "bold"),
        ])
    wb.add_sheet(
        Sheet(
            name="19-Row Partner Catalog",
            headers=cat_headers,
            rows=cat_sheet_rows,
            widths=[16, 18, 16, 15, 38, 16, 13, 14, 34, 13, 38, 42, 14],
        )
    )

    # Sheet 3: Unit Economics Model
    wb.add_sheet(
        Sheet(
            name="Unit Economics Model",
            headers=["Line Item", "Core Desk ($67)", "Studio Kit ($99)", "Focused Pack ($39)", "Assumption / Formula Note"],
            widths=[34, 18, 18, 18, 48],
            auto_filter=False,
            rows=[
                ["Unit Price (USD)", Cell(67.0, "currency"), Cell(99.0, "currency"), Cell(39.0, "currency"), "Self-serve product price input"],
                ["MoR + Fulfillment Cost / Sale", Cell(4.0, "currency"), Cell(5.5, "currency"), Cell(2.5, "currency"), "Polar.sh 5%+$0.50 or Whop 2.7%+$0.30+2% tax"],
                ["Refund Reserve Rate", Cell(0.05, "percent"), Cell(0.05, "percent"), Cell(0.05, "percent"), "5% reserve for 30-day no-questions refund policy"],
                ["Monthly Qualified Visits", Cell(2000, "integer"), Cell(2000, "integer"), Cell(2000, "integer"), "Illustrative monthly reader traffic assumption"],
                ["Base Visit-to-Order Conversion", Cell(0.015, "percent"), Cell(0.015, "percent"), Cell(0.015, "percent"), "Illustrative 1.5% conversion rate"],
                ["Target Monthly Net Goal", Cell(3000.0, "currency"), Cell(3000.0, "currency"), Cell(3000.0, "currency"), "Target net contribution before taxes/overhead"],
                [Cell("Derived Unit Metrics (Formulas)", "section"), Cell("", "section"), Cell("", "section"), Cell("", "section"), Cell("Matches scripts/offer-economics.mjs", "section")],
                ["Net Revenue per Sale", Cell(Formula("ROUND(B2*(1-B4),2)"), "currency"), Cell(Formula("ROUND(C2*(1-C4),2)"), "currency"), Cell(Formula("ROUND(D2*(1-D4),2)"), "currency"), "Unit Price * (1 - Refund Rate)"],
                ["Net Contribution per Sale", Cell(Formula("ROUND(B9-B3,2)"), "currency"), Cell(Formula("ROUND(C9-C3,2)"), "currency"), Cell(Formula("ROUND(D9-D3,2)"), "currency"), "Net Revenue - Unit Cost"],
                ["Effective Margin %", Cell(Formula("B10/B2"), "percent"), Cell(Formula("C10/C2"), "percent"), Cell(Formula("D10/D2"), "percent"), "Net Contribution / Gross Price"],
                ["Orders Needed for Monthly Goal", Cell(Formula("ROUNDUP(B7/B10,0)"), "integer"), Cell(Formula("ROUNDUP(C7/C10,0)"), "integer"), Cell(Formula("ROUNDUP(D7/D10,0)"), "integer"), "ROUNDUP(Goal / Net Contribution, 0)"],
                ["Monthly Visits Needed for Goal", Cell(Formula("ROUNDUP(B12/B6,0)"), "integer"), Cell(Formula("ROUNDUP(C12/C6,0)"), "integer"), Cell(Formula("ROUNDUP(D12/D6,0)"), "integer"), "ROUNDUP(Orders / Conversion Rate, 0)"],
                [Cell("Illustrative Scenarios (Not Guarantees)", "section"), Cell("", "section"), Cell("", "section"), Cell("", "section"), Cell("0.5x Conservative, 1.0x Base, 1.5x Upside", "section")],
                ["Conservative Orders (0.5x Conv)", Cell(Formula("INT(B5*(B6*0.5))"), "integer"), Cell(Formula("INT(C5*(C6*0.5))"), "integer"), Cell(Formula("INT(D5*(D6*0.5))"), "integer"), "FLOOR(Visits * 0.5 * Conversion)"],
                ["Conservative Net Contribution", Cell(Formula("ROUND(B15*B10,2)"), "currency"), Cell(Formula("ROUND(C15*C10,2)"), "currency"), Cell(Formula("ROUND(D15*D10,2)"), "currency"), "Conservative Orders * Net Contribution"],
                ["Base Orders (1.0x Conv)", Cell(Formula("INT(B5*B6)"), "integer"), Cell(Formula("INT(C5*C6)"), "integer"), Cell(Formula("INT(D5*D6)"), "integer"), "FLOOR(Visits * 1.0 * Conversion)"],
                ["Base Net Contribution", Cell(Formula("ROUND(B17*B10,2)"), "currency"), Cell(Formula("ROUND(C17*C10,2)"), "currency"), Cell(Formula("ROUND(D17*D10,2)"), "currency"), "Base Orders * Net Contribution"],
                ["Upside Orders (1.5x Conv)", Cell(Formula("INT(B5*(B6*1.5))"), "integer"), Cell(Formula("INT(C5*(C6*1.5))"), "integer"), Cell(Formula("INT(D5*(D6*1.5))"), "integer"), "FLOOR(Visits * 1.5 * Conversion)"],
                ["Upside Net Contribution", Cell(Formula("ROUND(B19*B10,2)"), "currency"), Cell(Formula("ROUND(C19*C10,2)"), "currency"), Cell(Formula("ROUND(D19*D10,2)"), "currency"), "Upside Orders * Net Contribution"],
                ["Base Goal Attainment %", Cell(Formula("B18/B7"), "percent"), Cell(Formula("C18/C7"), "percent"), Cell(Formula("D18/D7"), "percent"), "Base Net Contribution / Monthly Goal"],
            ],
        )
    )

    # Sheet 4: Offer Ladder & Kill Criteria
    wb.add_sheet(
        Sheet(
            name="Offer Ladder & Kill Criteria",
            headers=["Stage / Gate", "Price Floor", "Price Ceiling", "Midpoint", "Buyer Job & Deliverables", "Validation Gate & Kill Rule"],
            widths=[26, 14, 14, 14, 46, 50],
            rows=[
                ["Stage 01 · Entry (entry)", Cell(0.0, "currency"), Cell(0.0, "currency"), Cell(Formula("AVERAGE(B2:C2)"), "currency"), "30-minute benchmark win: free checklist, template, MIT CLI", "Live Day 1, zero login wall; permanent trust base"],
                ["Stage 02 · Focused Pack (pack)", Cell(24.0, "currency"), Cell(39.0, "currency"), Cell(Formula("AVERAGE(B3:C3)"), "currency"), "Automate or audit one recurring task with PRODUCT.md + .zip", "#request-access waitlist until 15+ signups; kill if <5 after 300 views"],
                ["Stage 03 · Studio & Income Kit (system)", Cell(67.0, "currency"), Cell(99.0, "currency"), Cell(Formula("AVERAGE(B4:C4)"), "currency"), "Full operating desk, HTML atlas, workbook, PDF, 4 Node CLIs", "Whop live bridge / Polar.sh MoR + 30-day refund; 90-day viability check"],
                ["Stage 04 · Continuity & Sprints", Cell(19.0, "currency"), Cell(149.0, "currency"), Cell(Formula("AVERAGE(B5:C5)"), "currency"), "Monthly partner/pricing diff brief ($19/mo) or scoped sprint", "Wait until 3 sample briefs exist; 2 negative quarterly checks -> archive"],
                ["30-Day Seed Gate", Cell(0.0, "currency"), Cell(0.0, "currency"), Cell(0.0, "currency"), "4 comparisons + 1 checklist + 1 PRODUCT.md + 4 distribution cuts", "Missed threshold -> narrow query once or archive category"],
                ["90-Day Commercial Gate", Cell(0.0, "currency"), Cell(0.0, "currency"), Cell(0.0, "currency"), "Net > $0 after tools, >=1.5% click-to-offer, all terms <90d", "Two or more 'no' answers -> cut scope or archive within 14 days"],
            ],
        )
    )

    # Sheet 5: Coding Tool Matrix
    wb.add_sheet(
        Sheet(
            name="Coding Tool Matrix",
            headers=[
                "Tool", "Vendor", "Entry Pricing", "Instruction Contract", "Affiliate Cash",
                "Accuracy (30%)", "Cost Clarity (20%)", "Portability (20%)", "Safety (15%)",
                "Setup (15%)", "Weighted Score (/5)", "Primary Source URL",
            ],
            widths=[18, 15, 30, 26, 26, 14, 15, 15, 13, 13, 16, 40],
            rows=[
                ["Claude Code", "Anthropic", "Claude Pro ($20/mo), Max ($100+), API", "CLAUDE.md + .claude/skills/", "None (Enterprise network only)", Cell(4.8, "decimal"), Cell(3.9, "decimal"), Cell(4.3, "decimal"), Cell(4.7, "decimal"), Cell(4.4, "decimal"), Cell(Formula("ROUND(F2*0.3+G2*0.2+H2*0.2+I2*0.15+J2*0.15,2)"), "decimal"), "https://code.claude.com/docs/en/setup"],
                ["Codex CLI & App", "OpenAI", "ChatGPT Free/Go ($8), Plus ($20/mo), API", "AGENTS.md + config.toml", "None (Enterprise network only)", Cell(4.6, "decimal"), Cell(4.2, "decimal"), Cell(4.7, "decimal"), Cell(4.8, "decimal"), Cell(4.5, "decimal"), Cell(Formula("ROUND(F3*0.3+G3*0.2+H3*0.2+I3*0.15+J3*0.15,2)"), "decimal"), "https://github.com/openai/codex"],
                ["Gemini CLI", "Google", "Paid Gemini API key or Vertex AI", "GEMINI.md + workspace", "None (Cloud partner only)", Cell(4.3, "decimal"), Cell(4.0, "decimal"), Cell(4.4, "decimal"), Cell(4.2, "decimal"), Cell(4.1, "decimal"), Cell(Formula("ROUND(F4*0.3+G4*0.2+H4*0.2+I4*0.15+J4*0.15,2)"), "decimal"), "https://github.com/google-gemini/gemini-cli"],
                ["Cursor", "Anysphere", "Pro / Pro+ / Ultra + metered usage", ".cursor/rules + AGENTS.md", "None cash ($25 credit referral)", Cell(4.5, "decimal"), Cell(3.6, "decimal"), Cell(3.7, "decimal"), Cell(4.0, "decimal"), Cell(4.8, "decimal"), Cell(Formula("ROUND(F5*0.3+G5*0.2+H5*0.2+I5*0.15+J5*0.15,2)"), "decimal"), "https://forum.cursor.com/t/cursor-referral-program/40555"],
                ["OpenCode", "Anomaly (OSS)", "Free CLI + BYOK or Go ($10/mo)", "AGENTS.md + opencode.json", "None (Open-source project)", Cell(4.1, "decimal"), Cell(4.8, "decimal"), Cell(4.9, "decimal"), Cell(4.2, "decimal"), Cell(4.0, "decimal"), Cell(Formula("ROUND(F6*0.3+G6*0.2+H6*0.2+I6*0.15+J6*0.15,2)"), "decimal"), "https://github.com/anomalyco/opencode"],
            ],
        )
    )

    wb.write(OUT_XLSX)

    # Round-trip verification
    with zipfile.ZipFile(OUT_XLSX, "r") as zf:
        assert zf.testzip() is None, "XLSX ZIP CRC failed"
        for name in zf.namelist():
            ET.fromstring(zf.read(name))
        sst = zf.read("xl/sharedStrings.xml").decode("utf-8")
        banned = "".join(["higgs", "field"])
        assert banned not in sst.lower(), "Forbidden term found in workbook"

    print(f"build-workbook: wrote {OUT_XLSX} ({OUT_XLSX.stat().st_size} bytes)")
    return OUT_XLSX


if __name__ == "__main__":
    build_workbook()
