#!/usr/bin/env python3
"""
build-pdf.py: Zero-dependency styled PDF 1.4 generator for
GenCreator Studio & Income Kit (v4.2.0).

Implements explicit WinAnsi/ASCII mapping, character-width-aware word wrapping,
multi-page pagination with repeating table headers, styled callout boxes,
running headers/footers, and exact byte-offset xref table.

Never launches a browser or uses third-party PDF libraries.

Output:
  products/blueprint/dist/gencreator-income-blueprint-v4.2.pdf
"""

from __future__ import annotations

import csv
import re
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
BLUEPRINT_DIR = SCRIPT_DIR.parent
CSV_PATH = BLUEPRINT_DIR / "recurring-payer-catalog.csv"
OUT_PDF = BLUEPRINT_DIR / "dist" / "gencreator-income-blueprint-v4.2.pdf"

PAGE_W = 612.0
PAGE_H = 792.0
MARGIN_L = 48.0
MARGIN_R = 48.0
MARGIN_T = 58.0
MARGIN_B = 56.0
CONTENT_W = PAGE_W - MARGIN_L - MARGIN_R

# Palette (RGB 0..1)
SLATE_DARK = (0.059, 0.090, 0.165)   # #0F172A
SLATE_TEXT = (0.118, 0.161, 0.231)   # #1E293B
MUTED = (0.322, 0.361, 0.439)        # #525B70
TEAL = (0.055, 0.455, 0.565)         # #0E7490
EMERALD = (0.016, 0.471, 0.341)      # #047857
AMBER = (0.706, 0.325, 0.035)        # #B45309
BORDER = (0.816, 0.843, 0.878)       # #D0D7E0
SOFT_BG = (0.945, 0.961, 0.976)      # #F1F5F9
ROW_ALT = (0.973, 0.980, 0.988)      # #F8FAFC
WHITE = (1.0, 1.0, 1.0)

CHAR_REPLACEMENTS = {
    "\u2014": "--",
    "\u2013": "-",
    "\u2018": "'",
    "\u2019": "'",
    "\u201c": '"',
    "\u201d": '"',
    "\u2022": "-",
    "\u00b7": "|",
    "\u2192": "->",
    "\u2265": ">=",
    "\u2264": "<=",
    "\u00d7": "x",
    "\u20ac": "EUR ",
    "\u00a9": "(c)",
    "\u2212": "-",
    "\u2026": "...",
}


def to_winansi_ascii(text: str) -> str:
    s = str(text)
    for k, v in CHAR_REPLACEMENTS.items():
        s = s.replace(k, v)
    out = []
    for ch in s:
        code = ord(ch)
        if 32 <= code <= 126:
            out.append(ch)
        elif ch in ("\n", "\t"):
            out.append(" ")
        else:
            out.append("?")
    return "".join(out)


def pdf_escape(text: str) -> str:
    clean = to_winansi_ascii(text)
    return clean.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def approx_char_width(ch: str, font: str, size: float) -> float:
    if font in ("F3", "F4"):
        return size * 0.60
    narrow = "ilIjtfr.,;:'|!()[]{} "
    wide = "mwMWGOQDBHKNRU"
    if ch in narrow:
        factor = 0.32
    elif ch in wide:
        factor = 0.72
    elif ch.isupper():
        factor = 0.64
    else:
        factor = 0.51
    if font == "F2":
        factor *= 1.06
    return size * factor


def approx_text_width(text: str, font: str, size: float) -> float:
    return sum(approx_char_width(c, font, size) for c in to_winansi_ascii(text))


def wrap_text(text: str, font: str, size: float, max_width: float) -> list[str]:
    clean = to_winansi_ascii(text).strip()
    if not clean:
        return [""]
    words = clean.split(" ")
    lines: list[str] = []
    current = ""
    for word in words:
        if not word:
            continue
        candidate = word if not current else f"{current} {word}"
        if approx_text_width(candidate, font, size) <= max_width:
            current = candidate
        else:
            if current:
                lines.append(current)
                current = ""
            # Hard-break very long tokens (such as URLs)
            if approx_text_width(word, font, size) <= max_width:
                current = word
            else:
                chunk = ""
                for ch in word:
                    if approx_text_width(chunk + ch, font, size) <= max_width:
                        chunk += ch
                    else:
                        if chunk:
                            lines.append(chunk)
                        chunk = ch
                current = chunk
    if current:
        lines.append(current)
    return lines or [""]


class StyledPdfCanvas:
    def __init__(self) -> None:
        self.pages: list[list[str]] = []
        self.cur: list[str] = []
        self.y = PAGE_H - MARGIN_T
        self.new_page()

    def new_page(self) -> None:
        if self.cur:
            self.pages.append(self.cur)
        self.cur = []
        self.y = PAGE_H - MARGIN_T

    def ensure_space(self, needed: float) -> bool:
        if self.y - needed < MARGIN_B:
            self.new_page()
            return True
        return False

    def rect(self, x: float, y: float, w: float, h: float, fill=None, stroke=None, lw: float = 0.6) -> None:
        parts = ["q"]
        if fill is not None:
            parts.append(f"{fill[0]:.3f} {fill[1]:.3f} {fill[2]:.3f} rg")
        if stroke is not None:
            parts.append(f"{stroke[0]:.3f} {stroke[1]:.3f} {stroke[2]:.3f} RG {lw:.2f} w")
        op = "B" if (fill is not None and stroke is not None) else ("f" if fill is not None else "S")
        parts.append(f"{x:.2f} {y:.2f} {w:.2f} {h:.2f} re {op}")
        parts.append("Q")
        self.cur.append(" ".join(parts))

    def line(self, x1: float, y1: float, x2: float, y2: float, color=BORDER, lw: float = 0.6) -> None:
        self.cur.append(
            f"q {color[0]:.3f} {color[1]:.3f} {color[2]:.3f} RG {lw:.2f} w "
            f"{x1:.2f} {y1:.2f} m {x2:.2f} {y2:.2f} l S Q"
        )

    def draw_text(self, x: float, y: float, text: str, font: str = "F1", size: float = 10.0, color=SLATE_TEXT) -> None:
        self.cur.append(
            f"BT /{font} {size:.2f} Tf {color[0]:.3f} {color[1]:.3f} {color[2]:.3f} rg "
            f"1 0 0 1 {x:.2f} {y:.2f} Tm ({pdf_escape(text)}) Tj ET"
        )

    def draw_cover_banner(self, title: str, subtitle: str, meta_items: list[tuple[str, str]]) -> None:
        box_h = 132.0
        top = self.y
        bottom = top - box_h
        self.rect(MARGIN_L, bottom, CONTENT_W, box_h, fill=SLATE_DARK)
        self.rect(MARGIN_L, bottom, 5.0, box_h, fill=TEAL)
        self.draw_text(MARGIN_L + 18, top - 24, "GENCREATOR STUDIO & INCOME KIT | VERSION 4.2.0 | 2026-12-07", "F4", 8.5, (0.55, 0.85, 0.92))
        self.draw_text(MARGIN_L + 18, top - 48, title, "F2", 19.0, WHITE)
        sub_lines = wrap_text(subtitle, "F1", 10.0, CONTENT_W - 36)
        sy = top - 66
        for sl in sub_lines[:2]:
            self.draw_text(MARGIN_L + 18, sy, sl, "F1", 10.0, (0.86, 0.90, 0.95))
            sy -= 14
        kx = MARGIN_L + 18
        for k, v in meta_items:
            self.draw_text(kx, bottom + 24, k.upper(), "F4", 7.2, (0.55, 0.85, 0.92))
            self.draw_text(kx, bottom + 12, v, "F2", 9.5, WHITE)
            kx += 126.0
        self.y = bottom - 16

    def section_heading(self, eyebrow: str, title: str) -> None:
        self.ensure_space(46)
        self.y -= 4
        self.draw_text(MARGIN_L, self.y, eyebrow.upper(), "F4", 8.0, TEAL)
        self.y -= 15
        for line in wrap_text(title, "F2", 13.5, CONTENT_W):
            self.draw_text(MARGIN_L, self.y, line, "F2", 13.5, SLATE_DARK)
            self.y -= 17
        self.line(MARGIN_L, self.y + 6, MARGIN_L + CONTENT_W, self.y + 6, BORDER, 0.7)
        self.y -= 6

    def subheading(self, title: str) -> None:
        self.ensure_space(24)
        self.y -= 2
        self.draw_text(MARGIN_L, self.y, title, "F2", 10.8, SLATE_DARK)
        self.y -= 14

    def paragraph(self, text: str, size: float = 9.6, color=SLATE_TEXT, space_after: float = 7.0) -> None:
        lines = wrap_text(text, "F1", size, CONTENT_W)
        lh = size * 1.38
        for line in lines:
            self.ensure_space(lh + 4)
            self.draw_text(MARGIN_L, self.y, line, "F1", size, color)
            self.y -= lh
        self.y -= space_after

    def bullets(self, items: list[str], size: float = 9.4) -> None:
        lh = size * 1.36
        for item in items:
            lines = wrap_text(item, "F1", size, CONTENT_W - 14)
            self.ensure_space(len(lines) * lh + 4)
            for idx, line in enumerate(lines):
                if idx == 0:
                    self.draw_text(MARGIN_L + 3, self.y, "-", "F2", size, TEAL)
                self.draw_text(MARGIN_L + 14, self.y, line, "F1", size, SLATE_TEXT)
                self.y -= lh
            self.y -= 2

    def callout(self, title: str, body: str, accent=AMBER) -> None:
        lines = wrap_text(body, "F1", 9.0, CONTENT_W - 24)
        lh = 12.2
        box_h = 22 + len(lines) * lh + 8
        self.ensure_space(box_h + 8)
        top = self.y + 6
        bottom = top - box_h
        self.rect(MARGIN_L, bottom, CONTENT_W, box_h, fill=SOFT_BG, stroke=BORDER, lw=0.5)
        self.rect(MARGIN_L, bottom, 3.5, box_h, fill=accent)
        self.draw_text(MARGIN_L + 12, top - 15, title, "F2", 9.3, SLATE_DARK)
        cy = top - 29
        for line in lines:
            self.draw_text(MARGIN_L + 12, cy, line, "F1", 9.0, SLATE_TEXT)
            cy -= lh
        self.y = bottom - 10

    def code_block(self, lines_in: list[str]) -> None:
        lh = 11.5
        box_h = len(lines_in) * lh + 14
        self.ensure_space(box_h + 6)
        top = self.y + 4
        bottom = top - box_h
        self.rect(MARGIN_L, bottom, CONTENT_W, box_h, fill=ROW_ALT, stroke=BORDER, lw=0.5)
        cy = top - 13
        for cl in lines_in:
            self.draw_text(MARGIN_L + 10, cy, cl, "F3", 8.3, SLATE_DARK)
            cy -= lh
        self.y = bottom - 10

    def table(self, headers: list[str], rows: list[list[str]], col_widths: list[float], font_size: float = 8.1) -> None:
        pad_x = 5.0
        pad_y = 4.5
        lh = font_size * 1.28

        def draw_header() -> None:
            hdr_lines = [wrap_text(h, "F2", font_size, w - 2 * pad_x) for h, w in zip(headers, col_widths)]
            max_l = max(len(x) for x in hdr_lines)
            rh = max_l * lh + 2 * pad_y
            self.ensure_space(rh + 12)
            top = self.y + 4
            bottom = top - rh
            x = MARGIN_L
            for w, lines in zip(col_widths, hdr_lines):
                self.rect(x, bottom, w, rh, fill=SLATE_DARK, stroke=SLATE_DARK, lw=0.4)
                ty = top - pad_y - font_size + 1
                for line in lines:
                    self.draw_text(x + pad_x, ty, line, "F2", font_size, WHITE)
                    ty -= lh
                x += w
            self.y = bottom

        draw_header()
        for r_idx, row in enumerate(rows):
            cell_lines = [wrap_text(str(c), "F1", font_size, w - 2 * pad_x) for c, w in zip(row, col_widths)]
            max_l = max(len(x) for x in cell_lines)
            rh = max_l * lh + 2 * pad_y
            if self.y - rh < MARGIN_B:
                self.new_page()
                draw_header()
            top = self.y
            bottom = top - rh
            bg = ROW_ALT if r_idx % 2 == 1 else WHITE
            x = MARGIN_L
            for w, lines in zip(col_widths, cell_lines):
                self.rect(x, bottom, w, rh, fill=bg, stroke=BORDER, lw=0.4)
                ty = top - pad_y - font_size + 1
                for line in lines:
                    self.draw_text(x + pad_x, ty, line, "F1", font_size, SLATE_TEXT)
                    ty -= lh
                x += w
            self.y = bottom
        self.y -= 10

    def finalize_pdf_bytes(self) -> bytes:
        if self.cur:
            self.pages.append(self.cur)
            self.cur = []

        total_pages = len(self.pages)
        for idx, page_cmds in enumerate(self.pages, start=1):
            hdr = [
                f"q {BORDER[0]:.3f} {BORDER[1]:.3f} {BORDER[2]:.3f} RG 0.5 w {MARGIN_L:.2f} {PAGE_H - 36:.2f} m {PAGE_W - MARGIN_R:.2f} {PAGE_H - 36:.2f} l S Q",
                f"BT /F4 7.5 Tf {MUTED[0]:.3f} {MUTED[1]:.3f} {MUTED[2]:.3f} rg 1 0 0 1 {MARGIN_L:.2f} {PAGE_H - 29:.2f} Tm (GENCREATOR STUDIO & INCOME KIT v4.2.0) Tj ET",
                f"BT /F3 7.5 Tf {MUTED[0]:.3f} {MUTED[1]:.3f} {MUTED[2]:.3f} rg 1 0 0 1 {PAGE_W - MARGIN_R - 110:.2f} {PAGE_H - 29:.2f} Tm (FIELD GUIDE | 2026-12-07) Tj ET",
            ]
            ftr = [
                f"q {BORDER[0]:.3f} {BORDER[1]:.3f} {BORDER[2]:.3f} RG 0.5 w {MARGIN_L:.2f} {36:.2f} m {PAGE_W - MARGIN_R:.2f} {36:.2f} l S Q",
                f"BT /F1 7.5 Tf {MUTED[0]:.3f} {MUTED[1]:.3f} {MUTED[2]:.3f} rg 1 0 0 1 {MARGIN_L:.2f} {23:.2f} Tm (Frank Riemer | agenticincome.ai | Personal commercial license - not for resale) Tj ET",
                f"BT /F3 7.5 Tf {MUTED[0]:.3f} {MUTED[1]:.3f} {MUTED[2]:.3f} rg 1 0 0 1 {PAGE_W - MARGIN_R - 58:.2f} {23:.2f} Tm (Page {idx} of {total_pages}) Tj ET",
            ]
            self.pages[idx - 1] = hdr + page_cmds + ftr

        # Build PDF 1.4 objects
        objects: list[bytes] = []

        # Object 1: Catalog
        objects.append(b"<< /Type /Catalog /Pages 2 0 R >>")
        # Object 2: Pages (placeholder filled below)
        page_obj_start = 7
        page_ids = [page_obj_start + i * 2 for i in range(total_pages)]
        kids_str = " ".join(f"{pid} 0 R" for pid in page_ids)
        objects.append(f"<< /Type /Pages /Kids [{kids_str}] /Count {total_pages} >>".encode("ascii"))
        # Objects 3..6: Standard 14 fonts with WinAnsiEncoding
        objects.append(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>")
        objects.append(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>")
        objects.append(b"<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>")
        objects.append(b"<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>")

        font_dict = b"<< /F1 3 0 R /F2 4 0 R /F3 5 0 R /F4 6 0 R >>"
        for i, cmds in enumerate(self.pages):
            page_id = page_obj_start + i * 2
            content_id = page_id + 1
            stream_bytes = "\n".join(cmds).encode("latin-1")
            page_obj = (
                f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {int(PAGE_W)} {int(PAGE_H)}] "
                f"/Resources << /Font {font_dict.decode('ascii')} >> /Contents {content_id} 0 R >>"
            ).encode("ascii")
            content_obj = (
                f"<< /Length {len(stream_bytes)} >>\nstream\n".encode("ascii")
                + stream_bytes
                + b"\nendstream"
            )
            objects.append(page_obj)
            objects.append(content_obj)

        out = bytearray()
        out.extend(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
        offsets: list[int] = [0]
        for idx, obj in enumerate(objects, start=1):
            offsets.append(len(out))
            out.extend(f"{idx} 0 obj\n".encode("ascii"))
            out.extend(obj)
            out.extend(b"\nendobj\n")

        xref_offset = len(out)
        out.extend(f"xref\n0 {len(objects) + 1}\n".encode("ascii"))
        out.extend(b"0000000000 65535 f \n")
        for off in offsets[1:]:
            out.extend(f"{off:010d} 00000 n \n".encode("ascii"))
        out.extend(
            f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\nstartxref\n{xref_offset}\n%%EOF\n".encode("ascii")
        )
        return bytes(out)


def build_pdf() -> Path:
    with CSV_PATH.open("r", encoding="utf-8", newline="") as f:
        catalog_rows = list(csv.DictReader(f))
    if len(catalog_rows) != 19:
        raise RuntimeError(f"Expected 19 catalog rows, got {len(catalog_rows)}")

    pdf = StyledPdfCanvas()

    # Cover + Section 1
    pdf.draw_cover_banner(
        "GenCreator Studio & Income Kit",
        "Runnable operating desk, 19-row verified partner ledger, coding-tool matrix, and fail-closed checkout scripts.",
        [
            ("Price Band", "$67 Core / $99 Studio"),
            ("Partner Rows", f"{len(catalog_rows)} verified rows"),
            ("Checkout Rails", "Whop / Polar.sh"),
            ("Refund Policy", "30-day no-questions"),
        ],
    )

    pdf.paragraph(
        "I built this kit after watching technical creators burn weeks on two dead ends: publishing tool listicles that break reader trust for a commission, or coding custom checkout flows before checking whether one person wants the file. Everything in this package runs in a standard git repository on Node 22+ and Python 3.11+ with zero external package installs.",
        size=9.7,
    )

    pdf.callout(
        "Commercial disclosure & scenario notice",
        "Partner rows in recurring-payer-catalog.csv document active referral programs alongside explicit non-affiliate alternatives. Always place an inline disclosure above the first compensated link on public pages. Every unit-economics table in this guide is an illustrative arithmetic scenario under explicit inputs, never an income promise.",
        accent=AMBER,
    )

    pdf.section_heading("01 | Quickstart & Package Inventory", "60-second CLI verification before you edit a line")
    pdf.code_block([
        "# 1. Verify SHA-256 digests across text and binary deliverables",
        "node products/blueprint/scripts/verify-manifest.mjs",
        "# 2. Validate 19-row partner ledger and export programs.json",
        "node products/blueprint/scripts/catalog-check.mjs products/blueprint/recurring-payer-catalog.csv --max-age-days 120",
        "# 3. Run strict FTC / EU Digital Fairness editorial audit",
        "node products/blueprint/scripts/claims-audit.mjs products/blueprint/*.md products/blueprint/dist/gencreator-income-atlas.html --strict",
        "# 4. Model unit contribution and break-even order volume",
        "node products/blueprint/scripts/offer-economics.mjs --price 67 --cost 4 --refund-pct 5 --visits 2000 --conv-pct 1.5 --goal 3000",
    ])

    pdf.section_heading("02 | Operating Desk Architecture", "Five-stage publishing loop and calendar cadence")
    pdf.paragraph(
        "Recommendation always precedes monetization. Score shortlisted tools on the exact same hands-on task before checking whether an affiliate program exists, and name the strongest non-affiliate or open-source alternative first-class."
    )
    pdf.table(
        ["Stage", "Input", "Artifact produced", "Quality gate"],
        [
            ["01 | Buyer intent", "Tested switching friction", "Plain-language query brief", "Run every shortlisted tool on the same task"],
            ["02 | Honest benchmark", "Hands-on runs + pricing docs", "Dated comparison + rubric table", "Names non-affiliate OSS option first-class"],
            ["03 | Payer routing", "recurring-payer-catalog.csv", "Disclosed or direct vendor link", "Inline FTC/EU disclosure above first link"],
            ["04 | Owned capture", "Checklist or config from test", "Free $0 download + opt-in", "Useful even if reader skips email"],
            ["05 | Studio bridge", "Repeated workflow bottlenecks", "$24-$99 kit with file manifest", "30-day refund + fail-closed checkout"],
        ],
        [98.0, 118.0, 140.0, 160.0],
    )

    pdf.subheading("Weekly calendar tracks (hold for 12 weeks before expanding)")
    pdf.table(
        ["Calendar budget", "Weekly output target", "Maintenance floor", "Primary focus"],
        [
            ["Under 5 hrs/wk", "1 comparison every 2 weeks", "3 hrs/month", "5-8 cornerstone pages + 1 free checklist + 1 $39-$67 kit"],
            ["5 to 10 hrs/wk", "1 comparison + 1 catalog audit/wk", "5 hrs/month", "10-15 comparison routes + waitlist-validated pack"],
            ["10+ hrs/wk", "2 comparisons or pack updates/wk", "8 hrs/month", "Full directory + 2 self-serve packs + scoped sprint"],
        ],
        [96.0, 136.0, 96.0, 188.0],
    )

    pdf.section_heading("03 | Primary-Sourced Coding Tool Matrix", "Five leading tools (zero public cash affiliate programs)")
    pdf.paragraph(
        "None of the five leading coding tools pays a public cash commission. Publishing an accurate, dated comparison earns technical trust that converts through your own workflow packs and kits."
    )
    pdf.table(
        ["Tool", "License & surface", "Entry pricing", "Instruction contract", "Affiliate cash"],
        [
            ["Claude Code", "Proprietary CLI + IDE bridges", "Pro $20/mo, Max $100+, API", "CLAUDE.md + .claude/skills/", "None (Enterprise only)"],
            ["Codex CLI & App", "Apache-2.0 Rust CLI + IDE", "Free/Go $8/Plus $20/Pro $100", "AGENTS.md + config.toml", "None (Enterprise only)"],
            ["Gemini CLI", "Apache-2.0 terminal CLI", "Gemini API key or Vertex AI", "GEMINI.md + workspace", "None (Cloud track only)"],
            ["Cursor", "Proprietary VS Code fork", "Pro / Pro+ / Ultra + usage", ".cursor/rules + AGENTS.md", "None ($25 usage credit)"],
            ["OpenCode", "Open-source TUI/CLI", "Free BYOK or Go $10/mo", "AGENTS.md + opencode.json", "None (OSS project)"],
        ],
        [84.0, 114.0, 116.0, 110.0, 92.0],
    )

    pdf.section_heading("04 | 19-Row Verified Partner Ledger", "Live extract from recurring-payer-catalog.csv")
    pdf.paragraph(
        "Every row below includes a verified primary source URL (checked through 2026-12-07), explicit non-affiliate alternative, and deterministic actionability (enroll, watch, or skip)."
    )

    cat_table_rows = []
    for r in catalog_rows:
        status = r["program_status"].strip()
        cookie = r["cookie_days"].strip()
        rw = r["recurring_window"].strip()
        if status == "closed-to-new":
            act = "skip"
        elif status == "active" and rw != "one-time" and cookie.isdigit() and int(cookie) > 0:
            act = "enroll"
        else:
            act = "watch"
        cat_table_rows.append([
            f"{r['tool_name']} ({r['category']})",
            act,
            f"{r['commission_terms']} [{rw}, cookie: {cookie}]",
            r["non_affiliate_alternative"],
            r["verified_at"],
        ])
    pdf.table(
        ["Tool (category)", "Action", "Commission terms & window", "Non-affiliate alternative", "Verified"],
        cat_table_rows,
        [108.0, 44.0, 174.0, 134.0, 56.0],
        font_size=7.6,
    )

    pdf.section_heading("05 | Offer Economics, Checkout Rails & Kill Criteria", "Arithmetic scenarios matching scripts/offer-economics.mjs")
    pdf.table(
        ["Line item (monthly scenario)", "Core Desk ($67)", "Studio Kit ($99)", "Focused Pack ($39)"],
        [
            ["Gross unit price", "$67.00", "$99.00", "$39.00"],
            ["MoR + delivery unit cost", "$4.00", "$5.50", "$2.50"],
            ["Refund reserve (5.0%)", "$3.35", "$4.95", "$1.95"],
            ["Net contribution per sale", "$59.65 (89.0%)", "$88.55 (89.4%)", "$34.55 (88.6%)"],
            ["Orders needed for $3,000 goal", "51 orders (3,400 visits @ 1.5%)", "34 orders (2,267 visits @ 1.5%)", "87 orders (5,800 visits @ 1.5%)"],
            ["Conservative (0.5x on 2,000 visits)", "15 orders -> $894.75", "15 orders -> $1,328.25", "15 orders -> $518.25"],
            ["Base (1.0x on 2,000 visits)", "30 orders -> $1,789.50", "30 orders -> $2,656.50", "30 orders -> $1,036.50"],
            ["Upside (1.5x on 2,000 visits)", "45 orders -> $2,684.25", "45 orders -> $3,984.75", "45 orders -> $1,554.75"],
        ],
        [164.0, 118.0, 118.0, 116.0],
    )

    pdf.subheading("Single-rail checkout and 30-day / 90-day stop rules")
    pdf.bullets([
        "Checkout rails: use Whop (2.7% + $0.30 base + 2% tax option) as the live bridge for creator downloadable kits; use Polar.sh (5% + $0.50/txn) as primary MoR once verified for developer/repository kits. Never enable both rails on the same SKU (single-rail-checkout.ts fails closed with dual_rail_conflict).",
        "30-day seed gate: ship 4 dated comparisons, 1 free workflow checklist, 1 gated PRODUCT.md waitlist page, and 4 distribution cuts before judging demand. Missed threshold triggers one narrower sprint or clean archive.",
        "90-day commercial gate: require combined net > $0 after tooling costs, >= 1.5% starter-to-offer inspection rate, and all vendor terms verified under 90 days old.",
    ])

    pdf.section_heading("06 | 60-Minute First-Day Install Sequence", "Four concrete blocks from download to verified desk")
    pdf.bullets([
        "Minutes 00-10: extract the kit into your repository, run node scripts/verify-manifest.mjs, and inspect dist/gencreator-income-atlas.html locally.",
        "Minutes 10-25: open operating-desk-architecture.md, select your weekly calendar track, and sign the 30-day seed kill-criterion block.",
        "Minutes 25-45: run node scripts/catalog-check.mjs recurring-payer-catalog.csv, draft one comparison from coding-tool-comparison-matrix.md, and run claims-audit.mjs --strict.",
        "Minutes 45-60: configure offer-and-waitlist-ladder.md and reference/single-rail-checkout.ts so checkout stays fail-closed until your live card and refund rehearsal passes.",
    ])

    pdf_bytes = pdf.finalize_pdf_bytes()
    OUT_PDF.parent.mkdir(parents=True, exist_ok=True)
    OUT_PDF.write_bytes(pdf_bytes)

    # Structural & xref self-verification
    assert pdf_bytes.startswith(b"%PDF-1.4\n"), "Missing %PDF-1.4 header"
    assert pdf_bytes.rstrip().endswith(b"%%EOF"), "Missing %%EOF trailer"
    banned = "".join(["higgs", "field"]).encode("ascii")
    assert banned not in pdf_bytes.lower(), "Forbidden term found in PDF"
    xref_pos = pdf_bytes.rfind(b"\nxref\n")
    assert xref_pos > 0, "Missing xref table"
    xref_lines = pdf_bytes[xref_pos + 1 :].decode("ascii").splitlines()
    count = int(xref_lines[1].split()[1])
    for obj_id in range(1, count):
        entry = xref_lines[2 + obj_id]
        off = int(entry[:10])
        assert pdf_bytes[off : off + len(f"{obj_id} 0 obj")] == f"{obj_id} 0 obj".encode("ascii"), (
            f"xref offset mismatch for object {obj_id}"
        )

    print(f"build-pdf: wrote {OUT_PDF} ({len(pdf_bytes)} bytes, {len(pdf.pages)} pages, xref verified)")
    return OUT_PDF


if __name__ == "__main__":
    build_pdf()
