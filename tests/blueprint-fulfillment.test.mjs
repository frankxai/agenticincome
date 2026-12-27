import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyBlueprintFulfillment, checkPolarFailClosedSource } from '../scripts/verify-blueprint-fulfillment.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');
const VERIFIER_SCRIPT = path.join(REPO_ROOT, 'scripts', 'verify-blueprint-fulfillment.mjs');

function sha256(content) {
  return crypto.createHash('sha256').update(content, 'utf8').digest('hex');
}

function makeSyntheticFixture({ withLegacyHazards = false, placePaidInTree = false } = {}) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'bp-synth-'));
  const repoRoot = path.join(base, 'public-repo');
  const artifactDir = path.join(base, 'private-artifacts');
  fs.mkdirSync(path.join(repoRoot, 'products', 'blueprint'), { recursive: true });
  fs.mkdirSync(path.join(repoRoot, 'lib'), { recursive: true });
  fs.mkdirSync(path.join(repoRoot, 'ops'), { recursive: true });
  fs.mkdirSync(artifactDir, { recursive: true });

  const sampleFiles = [
    { rel: 'products/blueprint/00-README.md', content: '# Synthetic README\nline 2\n' },
    { rel: 'products/blueprint/MANIFEST.json', content: '{"synthetic":true}\n' },
  ];

  const manifestEntries = sampleFiles.map((f) => {
    const buf = Buffer.from(f.content, 'utf8');
    fs.writeFileSync(path.join(artifactDir, path.basename(f.rel)), buf);
    if (placePaidInTree) {
      fs.writeFileSync(path.join(repoRoot, f.rel), buf);
    }
    return {
      path: f.rel,
      bytes: buf.byteLength,
      lines: f.content.split('\n').length - (f.content.endsWith('\n') ? 1 : 0),
      sha256: sha256(f.content),
    };
  });

  fs.writeFileSync(
    path.join(repoRoot, 'products', 'catalog.json'),
    JSON.stringify({
      products: [
        {
          id: 'blueprint',
          name: 'Synthetic Blueprint',
          price_cents: 6700,
          status: 'for sale — synthetic',
          delivery: { path: '/delivery/blueprint', files: manifestEntries.map((e) => e.path) },
        },
      ],
    }),
  );
  fs.writeFileSync(
    path.join(repoRoot, 'products', 'blueprint', 'paid-hashes.json'),
    JSON.stringify({ schema_version: 1, product_id: 'blueprint', files: manifestEntries }),
  );
  fs.writeFileSync(
    path.join(repoRoot, 'lib', 'polar.ts'),
    [
      "const PURCHASABLE_STATUS_PREFIX = 'for sale';",
      "const POLAR_API_BASES = { sandbox: 'https://sandbox-api.polar.sh/v1' };",
      "const PRODUCT_ID_ENV_KEYS = { blueprint: 'POLAR_PRODUCT_ID_BLUEPRINT' };",
      "const t = process.env.POLAR_ACCESS_TOKEN;",
      "const s = process.env.POLAR_SUCCESS_URL;",
      "const release = process.env.CHECKOUT_RELEASE?.trim().toLowerCase();",
      "if (release === 'sandbox' && polarServer() === 'sandbox') return 'sandbox';",
      "if (release === 'live' && polarServer() === 'production') return 'live';",
      "return 'closed';",
    ].join('\n'),
  );

  if (withLegacyHazards) {
    fs.writeFileSync(path.join(repoRoot, 'products', 'blueprint', 'AGENTIC_INCOME_BLUEPRINT.md'), 'legacy v2\n');
    fs.writeFileSync(path.join(repoRoot, 'ops', 'POLAR-SETUP.md'), 'zip income-architecture-blueprint-v2.zip\n');
  }

  return {
    base,
    repoRoot,
    artifactDir,
    cleanup: () => fs.rmSync(base, { recursive: true, force: true }),
  };
}

test('live repo manifest-only preflight passes with zero paid files in working tree and zero git-history reads', () => {
  const report = verifyBlueprintFulfillment({ repoRoot: REPO_ROOT });
  assert.equal(report.ok, true);
  assert.equal(report.catalogManifestParity, true);
  assert.equal(report.manifestSchemaValid, true);
  assert.equal(report.workingTreeCleanOfPaidPayload, true);
  assert.equal(report.fileCount, 7);
  assert.equal(report.bundleVerificationMode, 'manifest_only_no_private_artifact_dir');
  assert.equal(report.bundleVerified, null);
  assert.equal(report.tempDirCleanedUp, null);
  assert.equal(report.polarStaticIndicators.allPassed, true);
  assert.equal(report.polarStaticIndicators.certificationLevel, 'static_source_indicators_only');
});

test('verifies synthetic private artifactDir outside repoRoot and cleans temp dir', () => {
  const fx = makeSyntheticFixture();
  try {
    const report = verifyBlueprintFulfillment({ repoRoot: fx.repoRoot, artifactDir: fx.artifactDir });
    assert.equal(report.ok, true);
    assert.equal(report.bundleVerificationMode, 'private_artifact_dir');
    assert.equal(report.filesPassed, 2);
    assert.equal(report.bundleVerified, true);
    assert.equal(report.tempDirCleanedUp, true);
  } finally {
    fx.cleanup();
  }
});

test('detects tampered SHA-256 digest in synthetic private bundle and fails closed', () => {
  const fx = makeSyntheticFixture();
  try {
    const report = verifyBlueprintFulfillment({
      repoRoot: fx.repoRoot,
      artifactDir: fx.artifactDir,
      simulateCorruptHashFor: 'products/blueprint/MANIFEST.json',
    });
    assert.equal(report.ok, false);
    assert.equal(report.bundleVerified, false);
    assert.equal(report.filesPassed, 1);
    assert.equal(report.tempDirCleanedUp, true);
  } finally {
    fx.cleanup();
  }
});

test('fails closed when paid files sit in public working tree or artifactDir is inside repoRoot', () => {
  const fxLeak = makeSyntheticFixture({ placePaidInTree: true });
  try {
    const report = verifyBlueprintFulfillment({ repoRoot: fxLeak.repoRoot });
    assert.equal(report.ok, false);
    assert.equal(report.workingTreeCleanOfPaidPayload, false);
    assert.ok(report.hazards.some((h) => h.id === 'PAID_PAYLOAD_PRESENT_IN_PUBLIC_TREE'));
  } finally {
    fxLeak.cleanup();
  }

  const fxInside = makeSyntheticFixture();
  try {
    const insideDir = path.join(fxInside.repoRoot, 'nested-private');
    fs.mkdirSync(insideDir, { recursive: true });
    const report = verifyBlueprintFulfillment({ repoRoot: fxInside.repoRoot, artifactDir: insideDir });
    assert.equal(report.ok, false);
    assert.ok(report.hazards.some((h) => h.id === 'ARTIFACT_DIR_INSIDE_REPO_ROOT'));
  } finally {
    fxInside.cleanup();
  }
});

test('flags synthetic legacy v2 files and stale POLAR-SETUP.md v2.zip hazard without coupling to live repo', () => {
  const fx = makeSyntheticFixture({ withLegacyHazards: true });
  try {
    const report = verifyBlueprintFulfillment({ repoRoot: fx.repoRoot });
    const ids = new Set(report.hazards.map((h) => h.id));
    assert.equal(report.ok, true);
    assert.equal(ids.has('LEGACY_V2_FILES_IN_TREE'), true);
    assert.equal(ids.has('STALE_POLAR_SETUP_V2_REF'), true);
  } finally {
    fx.cleanup();
  }
});

test('rejects in-repository directory named ..private and missing --artifact-dir CLI value', () => {
  const fx = makeSyntheticFixture();
  try {
    const dotDotDir = path.join(fx.repoRoot, '..private');
    fs.mkdirSync(dotDotDir, { recursive: true });
    const report = verifyBlueprintFulfillment({ repoRoot: fx.repoRoot, artifactDir: dotDotDir });
    assert.equal(report.ok, false);
    assert.ok(report.hazards.some((h) => h.id === 'ARTIFACT_DIR_INSIDE_REPO_ROOT'));
  } finally {
    fx.cleanup();
  }

  for (const args of [['--artifact-dir'], ['--artifact-dir', '-h'], ['--repo-root', '-h']]) {
    let exitCode = 0;
    try {
      execFileSync(process.execPath, [VERIFIER_SCRIPT, ...args], { encoding: 'utf8', stdio: 'pipe' });
    } catch (err) {
      exitCode = err.status;
    }
    assert.equal(exitCode, 2, `Expected exit 2 for ${args.join(' ')}`);
  }
});

test('Polar source static indicators are labeled static-only and point to behavioral test suite', () => {
  const res = checkPolarFailClosedSource(path.join(REPO_ROOT, 'lib', 'polar.ts'));
  assert.equal(res.certificationLevel, 'static_source_indicators_only');
  assert.equal(res.behavioralSuiteRef, 'tests/polar-buy-path.test.mjs');
  assert.equal(res.allPassed, true);
  assert.equal(res.checks.requiresForSalePrefix, true);
  assert.equal(res.checks.requiresReleaseSwitch, true);
  assert.equal(res.checks.releaseSwitchRecognizesOnlySandboxAndLive, true);
  assert.equal(res.checks.requiresAccessToken, true);
  assert.equal(res.checks.requiresSuccessUrl, true);
  assert.equal(res.checks.mapsBlueprintExplicitly, true);
  assert.equal(res.checks.supportsSandboxIsolation, true);
});
