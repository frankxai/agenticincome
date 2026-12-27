#!/usr/bin/env node
/**
 * verify-blueprint-fulfillment.mjs — Read-only pre-flight verifier for the
 * Agentic Income Blueprint (v3.0.1, $67) catalog, manifest, and private bundle path.
 *
 * Strictly safe:
 *   - ZERO live payments, ZERO env mutations, ZERO network calls.
 *   - ZERO git-history extraction (public repositories must never automate paid-blob recovery).
 *   - Never writes paid Blueprint payload files into the git working tree.
 *   - When --artifact-dir <private-local-dir> is provided (must live OUTSIDE repoRoot),
 *     copies files into os.tmpdir(), verifies SHA-256/bytes/lines against paid-hashes.json,
 *     and removes the temp directory in finally.
 *
 * Exit codes:
 *   0 — catalog parity, manifest schema, public working-tree hygiene, static Polar
 *       indicators, and (when --artifact-dir is supplied) private bundle verification pass
 *   1 — verification failure
 *   2 — usage error
 */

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

const SHA256_HEX_RE = /^[a-f0-9]{64}$/;

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function countLines(buf) {
  const txt = buf.toString('utf8');
  if (txt.length === 0) return 0;
  return txt.split('\n').length - (txt.endsWith('\n') ? 1 : 0);
}

function canonicalPath(p) {
  const abs = path.resolve(p);
  const tail = [];
  let cur = abs;
  while (!fs.existsSync(cur)) {
    const parent = path.dirname(cur);
    if (parent === cur) return abs;
    tail.unshift(path.basename(cur));
    cur = parent;
  }
  const realBase = fs.realpathSync(cur);
  return tail.length > 0 ? path.join(realBase, ...tail) : realBase;
}

function isPathInsideOrEqual(targetPath, baseDir) {
  const rel = path.relative(canonicalPath(baseDir), canonicalPath(targetPath));
  return rel === '' || (rel !== '..' && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel));
}

function isValidManifestEntry(entry) {
  return (
    entry &&
    typeof entry.path === 'string' &&
    entry.path.startsWith('products/blueprint/') &&
    !entry.path.includes('..') &&
    typeof entry.sha256 === 'string' &&
    SHA256_HEX_RE.test(entry.sha256) &&
    Number.isInteger(entry.bytes) &&
    entry.bytes > 0 &&
    Number.isInteger(entry.lines) &&
    entry.lines > 0
  );
}

export function checkPolarFailClosedSource(polarTsPath) {
  const src = fs.readFileSync(polarTsPath, 'utf8');
  const checks = {
    requiresForSalePrefix: /PURCHASABLE_STATUS_PREFIX\s*=\s*['"]for sale['"]/.test(src),
    requiresReleaseSwitch: /CHECKOUT_RELEASE/.test(src) && /return ['"]closed['"]/.test(src),
    releaseSwitchRecognizesOnlySandboxAndLive:
      /release\s*===\s*['"]sandbox['"]\s*&&\s*polarServer\(\)\s*===\s*['"]sandbox['"]/.test(src) &&
      /release\s*===\s*['"]live['"]\s*&&\s*polarServer\(\)\s*===\s*['"]production['"]/.test(src) &&
      /return ['"]closed['"]/.test(src),
    requiresAccessToken: /POLAR_ACCESS_TOKEN/.test(src),
    requiresSuccessUrl: /POLAR_SUCCESS_URL/.test(src),
    mapsBlueprintExplicitly: /blueprint:\s*['"]POLAR_PRODUCT_ID_BLUEPRINT['"]/.test(src),
    supportsSandboxIsolation: /sandbox-api\.polar\.sh\/v1/.test(src),
  };
  return {
    certificationLevel: 'static_source_indicators_only',
    behavioralSuiteRef: 'tests/polar-buy-path.test.mjs',
    note: 'Regex checks confirm source markers only; run tests/polar-buy-path.test.mjs and tests/polar-checkout.test.mjs for behavioral checkout verification.',
    allPassed: Object.values(checks).every(Boolean),
    checks,
  };
}

export function verifyBlueprintFulfillment({
  repoRoot = process.cwd(),
  artifactDir = null,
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
  const manifestFilesArray = Array.isArray(manifest.files) ? manifest.files : [];
  const manifestSchemaValid =
    manifestFilesArray.length > 0 && manifestFilesArray.every(isValidManifestEntry);

  const catalogFiles = [...blueprint.delivery.files].sort();
  const manifestFiles = manifestFilesArray.map((f) => f.path).sort();
  const catalogManifestParity =
    catalogFiles.length === manifestFiles.length &&
    catalogFiles.every((f, i) => f === manifestFiles[i]);

  const hazards = [];

  // Ensure none of the paid manifest files exist inside the public working tree.
  const paidPresentInTree = manifestFilesArray
    .filter((entry) => typeof entry.path === 'string' && fs.existsSync(path.join(repoRoot, entry.path)))
    .map((entry) => entry.path);
  const workingTreeCleanOfPaidPayload = paidPresentInTree.length === 0;
  if (!workingTreeCleanOfPaidPayload) {
    hazards.push({
      id: 'PAID_PAYLOAD_PRESENT_IN_PUBLIC_TREE',
      severity: 'P0',
      detail: `Paid manifest files are present inside repoRoot: ${paidPresentInTree.join(', ')}. Keep paid artifacts strictly outside the public repository tree.`,
    });
  }

  // Optional private-directory verification (strictly outside repoRoot).
  let bundleVerificationMode = 'manifest_only_no_private_artifact_dir';
  let bundleVerified = null;
  let tempDirCleanedUp = null;
  let artifactDirValid = true;
  const fileResults = [];

  if (artifactDir !== null) {
    bundleVerificationMode = 'private_artifact_dir';
    if (isPathInsideOrEqual(artifactDir, repoRoot)) {
      artifactDirValid = false;
      bundleVerified = false;
      tempDirCleanedUp = true;
      hazards.push({
        id: 'ARTIFACT_DIR_INSIDE_REPO_ROOT',
        severity: 'P0',
        detail: 'artifactDir must reside outside repoRoot so paid artifacts never mix with the public repository.',
      });
    } else if (!fs.existsSync(artifactDir) || !fs.statSync(artifactDir).isDirectory()) {
      artifactDirValid = false;
      bundleVerified = false;
      tempDirCleanedUp = true;
      hazards.push({
        id: 'ARTIFACT_DIR_NOT_FOUND',
        severity: 'P1',
        detail: `Private artifact directory does not exist or is not a directory: ${artifactDir}`,
      });
    } else {
      bundleVerified = true;
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'blueprint-dryrun-'));
      try {
        for (const entry of manifestFilesArray) {
          const nestedCandidate = path.join(artifactDir, entry.path);
          const flatCandidate = path.join(artifactDir, path.basename(entry.path));
          const sourcePath = fs.existsSync(nestedCandidate)
            ? nestedCandidate
            : fs.existsSync(flatCandidate)
              ? flatCandidate
              : null;

          if (!sourcePath) {
            bundleVerified = false;
            fileResults.push({
              path: entry.path,
              presentInArtifactDir: false,
              ok: false,
            });
            continue;
          }

          const outFile = path.join(tmpDir, path.basename(entry.path));
          fs.copyFileSync(sourcePath, outFile);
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
            presentInArtifactDir: true,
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
        tempDirCleanedUp = !fs.existsSync(tmpDir);
      }
    }
  }

  // Operator warnings for known packaging hazards (do not fail manifest verification).
  const blueprintDir = path.join(repoRoot, 'products', 'blueprint');
  const legacyV2Present = LEGACY_V2_FILES.filter((name) =>
    fs.existsSync(path.join(blueprintDir, name)),
  );
  if (legacyV2Present.length > 0) {
    hazards.push({
      id: 'LEGACY_V2_FILES_IN_TREE',
      severity: 'P1',
      detail: `Superseded v2 files still exist in products/blueprint/: ${legacyV2Present.join(', ')}. Never zip the working directory blindly.`,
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

  const polarStaticIndicators = checkPolarFailClosedSource(polarTsPath);
  const bundleOk =
    artifactDir === null
      ? true
      : artifactDirValid && bundleVerified === true && tempDirCleanedUp === true;

  const ok =
    catalogManifestParity &&
    manifestSchemaValid &&
    workingTreeCleanOfPaidPayload &&
    polarStaticIndicators.allPassed &&
    bundleOk;

  return {
    checkedAt: new Date().toISOString(),
    product: {
      id: blueprint.id,
      name: blueprint.name,
      priceCents: blueprint.price_cents,
      status: blueprint.status,
      deliveryPath: blueprint.delivery.path,
    },
    catalogManifestParity,
    manifestSchemaValid,
    workingTreeCleanOfPaidPayload,
    fileCount: manifestFilesArray.length,
    bundleVerificationMode,
    filesPassed:
      artifactDir === null ? null : fileResults.filter((f) => f.ok).length,
    bundleVerified,
    tempDirCleanedUp,
    polarStaticIndicators,
    hazards,
    fileResults,
    ok,
  };
}

function requireFlagValue(argv, i, flagName) {
  const val = argv[i + 1];
  if (val === undefined || val === '' || val.startsWith('--')) {
    throw new Error(`Flag ${flagName} requires a non-empty path value`);
  }
  return val;
}

function parseArgs(argv) {
  const out = { json: false, repoRoot: process.cwd(), artifactDir: null };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--json') out.json = true;
    else if (a === '--repo-root') out.repoRoot = requireFlagValue(argv, i++, '--repo-root');
    else if (a === '--artifact-dir') out.artifactDir = requireFlagValue(argv, i++, '--artifact-dir');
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
      const filesLabel =
        report.bundleVerificationMode === 'private_artifact_dir'
          ? `${report.filesPassed}/${report.fileCount}`
          : `manifest-only(${report.fileCount})`;
      console.log(
        `Blueprint pre-flight: ok=${report.ok} mode=${report.bundleVerificationMode} files=${filesLabel} parity=${report.catalogManifestParity} schema=${report.manifestSchemaValid} treeClean=${report.workingTreeCleanOfPaidPayload} polarStatic=${report.polarStaticIndicators.allPassed} hazards=${report.hazards.length}`,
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
