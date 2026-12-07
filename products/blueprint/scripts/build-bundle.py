#!/usr/bin/env python3
"""
build-bundle.py: Updates MANIFEST.json (with binary-safe metadata for .xlsx
and .pdf), builds deterministic dist/gencreator-studio-income-kit-v4.2.zip,
verifies ZIP CRC integrity, and writes dist/CHECKSUMS.sha256.

Zero external dependencies (Python standard library only).

Usage:
  python products/blueprint/scripts/build-bundle.py [--skip-rebuild]
"""

from __future__ import annotations

import argparse
import hashlib
import json
import subprocess
import sys
import zipfile
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
BLUEPRINT_DIR = SCRIPT_DIR.parent
DIST_DIR = BLUEPRINT_DIR / "dist"
MANIFEST_PATH = BLUEPRINT_DIR / "MANIFEST.json"
BUNDLE_PATH = DIST_DIR / "gencreator-studio-income-kit-v4.2.zip"
CHECKSUMS_PATH = DIST_DIR / "CHECKSUMS.sha256"

FIXED_ZIP_DT = (2026, 12, 7, 0, 0, 0)

DELIVERABLES = [
    ("00-README.md", "markdown", "utf-8", "60-minute install sequence, CLI quickstart, and license boundaries"),
    ("operating-desk-architecture.md", "markdown", "utf-8", "Repository folder layout, daily/weekly cadence, scenario economics, and 30-day / 90-day kill criteria"),
    ("coding-tool-comparison-matrix.md", "markdown", "utf-8", "Primary-sourced matrix across Claude Code, OpenAI Codex, Gemini CLI, Cursor, and OpenCode plus comparison template"),
    ("recurring-payer-catalog.csv", "csv", "utf-8", "19-row verified video, creator, cloud, GPU, and observability partner ledger with non-affiliate alternatives"),
    ("previews/recurring-payer-catalog.sample.csv", "csv", "utf-8", "2-row preview extract of the verified partner ledger"),
    ("offer-and-waitlist-ladder.md", "markdown", "utf-8", "4-stage offer ladder ($0 starter to $67-$99 studio kits and $19/mo briefs) with TypeScript/JSON schema"),
    ("polar-fulfillment-checklist.md", "markdown", "utf-8", "Whop and Polar.sh MoR setup, 3-gate fail-closed checkout pattern, and 12-point live rehearsal"),
    ("product-kit.md", "markdown", "utf-8", "Model 2 playbook for packaging repeatable decisions into $19-$149 self-serve digital kits"),
    ("service-kit.md", "markdown", "utf-8", "Model 1 playbook for outcome-priced service deliveries with fixed scope armor and kill rules"),
    ("system-kit.md", "markdown", "utf-8", "Model 3 playbook for comparison assets, disclosed partner registries, and monthly maintenance floors"),
    ("AGENTIC_INCOME_BLUEPRINT.md", "markdown", "utf-8", "Compact architecture overview and 6 desk modules summary"),
    ("scripts/verify-manifest.mjs", "script", "utf-8", "Zero-dependency binary-safe SHA-256, byte-size, line-count, and LF integrity verifier"),
    ("scripts/claims-audit.mjs", "script", "utf-8", "Pre-publish FTC and EU Digital Fairness editorial linter for Markdown and HTML"),
    ("scripts/catalog-check.mjs", "script", "utf-8", "CSV schema validator, staleness auditor, actionability classifier, and programs.json compiler"),
    ("scripts/offer-economics.mjs", "script", "utf-8", "Fail-closed unit-economics, break-even order volume, and illustrative sensitivity scenario CLI"),
    ("scripts/build-atlas.mjs", "script", "utf-8", "Zero-dependency generator for the self-contained interactive HTML Atlas"),
    ("scripts/build-workbook.py", "script", "utf-8", "Zero-dependency OOXML .xlsx 5-sheet workbook builder"),
    ("scripts/build-pdf.py", "script", "utf-8", "Zero-dependency styled PDF 1.4 field guide builder with exact xref offsets"),
    ("scripts/build-bundle.py", "script", "utf-8", "Deterministic MANIFEST.json, ZIP bundle, and CHECKSUMS.sha256 builder"),
    ("reference/single-rail-checkout.ts", "script", "utf-8", "Drop-in fail-closed single-rail checkout resolver enforcing Polar API vs. external URL mutual exclusion"),
    ("dist/gencreator-income-atlas.html", "html", "utf-8", "Self-contained interactive HTML5 + inline SVG + embedded JSON Atlas"),
    ("dist/gencreator-income-workbook.xlsx", "xlsx", "binary", "5-sheet OOXML Excel workbook with live formulas and frozen headers"),
    ("dist/gencreator-income-blueprint-v4.2.pdf", "pdf", "binary", "Styled multi-page printable PDF 1.4 blueprint guide"),
]


def count_lf_lines(text: str) -> int:
    lines = text.split("\n")
    if len(lines) > 1 and lines[-1] == "":
        lines.pop()
    return len(lines)


def normalize_lf(path: Path) -> bytes:
    raw = path.read_bytes()
    if b"\r\n" in raw:
        raw = raw.replace(b"\r\n", b"\n")
        path.write_bytes(raw)
    return raw


def run_generators() -> None:
    subprocess.run(["node", str(SCRIPT_DIR / "build-atlas.mjs")], check=True)
    subprocess.run([sys.executable, str(SCRIPT_DIR / "build-workbook.py")], check=True)
    subprocess.run([sys.executable, str(SCRIPT_DIR / "build-pdf.py")], check=True)


def build_manifest() -> dict:
    files_list = []
    for filename, fmt, encoding, role in DELIVERABLES:
        fpath = BLUEPRINT_DIR / filename
        if not fpath.is_file():
            raise FileNotFoundError(f"Missing deliverable: {fpath}")
        if encoding == "utf-8":
            raw = normalize_lf(fpath)
            text = raw.decode("utf-8")
            sha = hashlib.sha256(raw).hexdigest()
            files_list.append({
                "path": f"products/blueprint/{filename}",
                "filename": filename,
                "format": fmt,
                "encoding": "utf-8",
                "role": role,
                "bytes": len(raw),
                "lines": count_lf_lines(text),
                "sha256": sha,
            })
        else:
            raw = fpath.read_bytes()
            sha = hashlib.sha256(raw).hexdigest()
            files_list.append({
                "path": f"products/blueprint/{filename}",
                "filename": filename,
                "format": fmt,
                "encoding": "binary",
                "role": role,
                "bytes": len(raw),
                "sha256": sha,
            })

    manifest = {
        "schemaVersion": "1.0.0",
        "productId": "blueprint",
        "archiveName": "gencreator-studio-income-kit-v4.2",
        "title": "GenCreator Studio & Income Kit",
        "version": "4.2.0",
        "releasedAt": "2026-12-07",
        "priceCents": 6700,
        "studioPriceCents": 9900,
        "currency": "USD",
        "merchantOfRecord": "whop-live-bridge / polar.sh",
        "refundPolicy": "30-day no-questions refund via checkout receipt reply",
        "license": "Personal commercial license for buyer-owned business repositories and workflows; no resale or public redistribution.",
        "companionPublicRepo": "https://github.com/frankxai/agentic-income-skills",
        "manifestSelfNote": f"MANIFEST.json records SHA-256 digests for all {len(files_list)} peer deliverables; dist ZIP archive digest lives in dist/CHECKSUMS.sha256.",
        "files": files_list,
    }
    manifest_bytes = (json.dumps(manifest, indent=2) + "\n").encode("utf-8")
    MANIFEST_PATH.write_bytes(manifest_bytes)
    return manifest


def build_zip_and_checksums(manifest: dict) -> None:
    DIST_DIR.mkdir(parents=True, exist_ok=True)
    archive_entries = [entry["filename"] for entry in manifest["files"]] + ["MANIFEST.json"]

    with zipfile.ZipFile(BUNDLE_PATH, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for rel in archive_entries:
            src = BLUEPRINT_DIR / rel
            zi = zipfile.ZipInfo(filename=rel, date_time=FIXED_ZIP_DT)
            zi.compress_type = zipfile.ZIP_DEFLATED
            zi.external_attr = 0o644 << 16
            zf.writestr(zi, src.read_bytes())

    with zipfile.ZipFile(BUNDLE_PATH, "r") as zf:
        bad = zf.testzip()
        if bad is not None:
            raise RuntimeError(f"ZIP CRC verification failed on: {bad}")
        entries_count = len(zf.namelist())

    dist_files = [
        "gencreator-income-atlas.html",
        "gencreator-income-workbook.xlsx",
        "gencreator-income-blueprint-v4.2.pdf",
        "gencreator-studio-income-kit-v4.2.zip",
    ]
    lines = []
    for name in dist_files:
        p = DIST_DIR / name
        digest = hashlib.sha256(p.read_bytes()).hexdigest()
        lines.append(f"{digest}  {name}")
    CHECKSUMS_PATH.write_bytes(("\n".join(lines) + "\n").encode("utf-8"))

    print(
        f"build-bundle: wrote {BUNDLE_PATH} ({BUNDLE_PATH.stat().st_size} bytes, {entries_count} entries) "
        f"and {CHECKSUMS_PATH}"
    )


def main() -> None:
    parser = argparse.ArgumentParser(description="Build GenCreator Studio & Income Kit v4.2 bundle")
    parser.add_argument("--skip-rebuild", action="store_true", help="Skip re-running atlas/workbook/pdf builders")
    args = parser.parse_args()
    if not args.skip_rebuild:
        run_generators()
    manifest = build_manifest()
    build_zip_and_checksums(manifest)


if __name__ == "__main__":
    main()
