#!/usr/bin/env node
/**
 * verify-blueprint-fulfillment.mjs — Read-only pre-flight verifier for the
 * Agentic Income Blueprint (v3.0.1, $67) checkout and fulfillment path.
 *
 * Strictly safe:
 *   - ZERO live payments, ZERO env mutations, ZERO network calls.
 *   - Never writes paid Blueprint payload files back into the git working tree.
 *   - Assembles the dry-run fulfillment bundle inside os.tmpdir(), verifies every
 *     SHA-256 digest against products/blueprint/paid-hashes.json, and deletes the
 *     temp directory in finally.
 *
 * Exit codes:
 *   0 — catalog, paid-hashes, historical v3.0.1 blobs, dry-run bundle, and
 *       fail-closed Polar contract all pass (hazards still reported explicitly)
 *   1 — verification failure (hash mismatch, missing blob, or contract breach)
 *   2 — usage error
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const LEGACY_V2_FILES = [
  'AGENTIC_INCOME_BLUEPRINT.md',
  'product-kit.md',
  'service-kit.md',
  'system-kit.md',
];

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function countLines(buf) {
  const txt = buf.toString('utf8');
  if (txt.length === 0) return 0;
  return txt.split('\n').length - (txt.endsWith('\n') ? 1 : 0);
}

function gitShowBuffer(repoRoot, ref, relPath) {
  return execFileSync('git', ['-C', repoRoot, 'show', `${ref}:${relPath}`], {
    maxBuffer: 20 * 1024 * 1024,
  });
}

export function checkPolarFailClosedSource(polarTsPath) {
  const src = fs.readFileSync(polarTsPath, 'utf8');
  const checks = {
    requiresForSalePrefix: /PURCHASABLE_STATUS_PREFIX\s*=\s*['"]for sale['"]/.test(src),
    requiresReleaseSwitch: /CHECKOUT_RELEASE/.test(src) && /return 'closed'/.test(src),
    requiresAccessToken: /POLAR_ACCESS_TOKEN/.test(src),
    requiresSuccessUrl: /POLAR_SUCCESS_URL/.test(src),
    mapsBlueprintExplicitly: /blueprint:\s*['"]POLAR_PRODUCT_ID_BLUEPRINT['"]/.test(src),
    supportsSandboxIsolation: /sandbox-api\.polar\.sh\/v1/.test(src),
  };
  return {
    allPassed: Object.values(checks).every(Boolean),
    checks,
  };
}

export function verifyBlueprintFulfillment({
  repoRoot = process.cwd(),
  historyRef = '9797e84~1',
  simulateCorruptHashFor = null,
} = {}) {
  const catalogPath = path.join(repoRoot, 'products', 'catalog.json');
  const paidHashesPath = path.join(repoRoot, 'products', 'blueprint', 'paid-hashes.json');
  const polarTsPath = path.join(repoRoot, 'lib', 'polar.ts');
  const polarSetupPath = path.join(repoRoot, 'ops', 'POLAR-SETUP.md');

  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  const blueprint = catalog.products.find((p) => p.id === 'blueprint');
  if (!blueprint) {
    throw new Error('Blueprint entry missing from products/catalog.json');
  }

  const manifest = JSON.parse(fs.readFileSync(paidHashesPath, 'utf8'));
  const catalogFiles = [...blueprint.delivery.files].sort();
  const manifestFiles = manifest.files.map((f) => f.path).sort();
  const catalogManifestParity =
    catalogFiles.length === manifestFiles.length &&
    catalogFiles.every((f, i) => f === manifestFiles[i]);

  // Verify every historical v3.0.1 blob and assemble/re-verify strictly inside os.tmpdir()
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'blueprint-dryrun-'));
  const fileResults = [];
  let bundleVerified = true;
  let cleanedUp = false;

  try {
    for (const entry of manifest.files) {
      let buf;
      try {
        buf = gitShowBuffer(repoRoot, historyRef, entry.path);
      } catch (err) {
        bundleVerified = false;
        fileResults.push({
          path: entry.path,
          presentInHistory: false,
          error: err.message,
        });
        continue;
      }

      const outFile = path.join(tmpDir, path.basename(entry.path));
      fs.writeFileSync(outFile, buf);
      const reread = fs.readFileSync(outFile);

      const expectedSha =
        simulateCorruptHashFor === entry.path ? '0'.repeat(64) : entry.sha256;
      const actualSha = sha256(reread);
      const actualBytes = reread.byteLength;
      const actualLines = countLines(reread);
      const shaMatch = actualSha === expectedSha;
      const bytesMatch = actualBytes === entry.bytes;
      const linesMatch = actualLines === entry.lines;

      if (!shaMatch || !bytesMatch || !linesMatch) {
        bundleVerified = false;
      }

      fileResults.push({
        path: entry.path,
        presentInHistory: true,
        expectedBytes: entry.bytes,
        actualBytes,
        expectedLines: entry.lines,
        actualLines,
        sha256Match: shaMatch,
        bytesMatch,
        linesMatch,
        ok: shaMatch && bytesMatch && linesMatch,
      });
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    cleanedUp = !fs.existsSync(tmpDir);
  }

  // Detect real repo hazards that block naive packaging
  const hazards = [];
  const blueprintDir = path.join(repoRoot, 'products', 'blueprint');
  const legacyV2Present = LEGACY_V2_FILES.filter((name) =>
    fs.existsSync(path.join(blueprintDir, name)),
  );
  if (legacyV2Present.length > 0) {
    hazards.push({
      id: 'LEGACY_V2_FILES_IN_TREE',
      severity: 'P0',
      detail: `Superseded v2 files still exist in products/blueprint/: ${legacyV2Present.join(', ')}. Never zip the working directory blindly.`,
    });
  }

  const manifestInWorkingTree = fs.existsSync(path.join(blueprintDir, 'MANIFEST.json'));
  if (!manifestInWorkingTree) {
    hazards.push({
      id: 'V3_PAYLOAD_REMOVED_FROM_TREE',
      severity: 'INFO',
      detail: `v3.0.1 files are absent from working tree by design (commit 9797e84); assemble release zip from verified ref ${historyRef} only.`,
    });
  }

  if (fs.existsSync(polarSetupPath)) {
    const setupText = fs.readFileSync(polarSetupPath, 'utf8');
    if (/income-architecture-blueprint-v2\.zip/.test(setupText)) {
      hazards.push({
        id: 'STALE_POLAR_SETUP_V2_REF',
        severity: 'P1',
        detail: 'ops/POLAR-SETUP.md §4 still references income-architecture-blueprint-v2.zip (4 files) instead of the 7-file v3.0.1 bundle.',
      });
    }
  }

  const polarContract = checkPolarFailClosedSource(polarTsPath);
  const headSha = execFileSync('git', ['-C', repoRoot, 'rev-parse', 'HEAD'], {
    encoding: 'utf8',
  }).trim();
  const historySha = execFileSync('git', ['-C', repoRoot, 'rev-parse', historyRef], {
    encoding: 'utf8',
  }).trim();

  const ok =
    catalogManifestParity &&
    bundleVerified &&
    cleanedUp &&
    polarContract.allPassed;

  return {
    checkedAt: new Date().toISOString(),
    headSha,
    historyRef,
    historySha,
    product: {
      id: blueprint.id,
      name: blueprint.name,
      priceCents: blueprint.price_cents,
      status: blueprint.status,
      deliveryPath: blueprint.delivery.path,
    },
    catalogManifestParity,
    fileCount: manifest.files.length,
    filesPassed: fileResults.filter((f) => f.ok).length,
    bundleVerified,
    tempDirCleanedUp: cleanedUp,
    polarContract,
    hazards,
    fileResults,
    ok,
  };
}

function parseArgs(argv) {
  const out = { json: false, repoRoot: process.cwd(), historyRef: '9797e84~1' };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--json') out.json = true;
    else if (a === '--repo-root') out.repoRoot = argv[++i];
    else if (a === '--history-ref') out.historyRef = argv[++i];
    else throw new Error(`Unknown flag: ${a}`);
  }
  return out;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  try {
    const args = parseArgs(process.argv.slice(2));
    const report = verifyBlueprintFulfillment(args);
    if (args.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(
        `Blueprint dry-run: ok=${report.ok} files=${report.filesPassed}/${report.fileCount} parity=${report.catalogManifestParity} polarFailClosed=${report.polarContract.allPassed} tempCleaned=${report.tempDirCleanedUp} hazards=${report.hazards.length}`,
      );
      for (const h of report.hazards) {
        console.log(`  [${h.severity}] ${h.id}: ${h.detail}`);
      }
    }
    process.exit(report.ok ? 0 : 1);
  } catch (err) {
    console.error(`verify-blueprint-fulfillment error: ${err.message}`);
    process.exit(2);
  }
}
