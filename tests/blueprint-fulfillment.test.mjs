import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyBlueprintFulfillment, checkPolarFailClosedSource } from '../scripts/verify-blueprint-fulfillment.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');

test('verifies all 7 v3.0.1 Blueprint blobs against paid-hashes.json in temp dir and cleans up', () => {
  const report = verifyBlueprintFulfillment({ repoRoot: REPO_ROOT, historyRef: '9797e84~1' });
  assert.equal(report.ok, true);
  assert.equal(report.catalogManifestParity, true);
  assert.equal(report.fileCount, 7);
  assert.equal(report.filesPassed, 7);
  assert.equal(report.bundleVerified, true);
  assert.equal(report.tempDirCleanedUp, true);
  assert.equal(report.polarContract.allPassed, true);
});

test('detects tampered SHA-256 digest and fails closed', () => {
  const report = verifyBlueprintFulfillment({
    repoRoot: REPO_ROOT,
    historyRef: '9797e84~1',
    simulateCorruptHashFor: 'products/blueprint/MANIFEST.json',
  });
  assert.equal(report.ok, false);
  assert.equal(report.bundleVerified, false);
  assert.equal(report.filesPassed, 6);
  assert.equal(report.tempDirCleanedUp, true);
});

test('flags legacy v2 working-tree files and stale POLAR-SETUP.md v2.zip hazard', () => {
  const report = verifyBlueprintFulfillment({ repoRoot: REPO_ROOT, historyRef: '9797e84~1' });
  const ids = new Set(report.hazards.map((h) => h.id));
  assert.equal(ids.has('LEGACY_V2_FILES_IN_TREE'), true);
  assert.equal(ids.has('STALE_POLAR_SETUP_V2_REF'), true);
});

test('Polar source maintains all 6 fail-closed checkout invariants', () => {
  const res = checkPolarFailClosedSource(path.join(REPO_ROOT, 'lib', 'polar.ts'));
  assert.equal(res.allPassed, true);
  assert.equal(res.checks.requiresForSalePrefix, true);
  assert.equal(res.checks.requiresReleaseSwitch, true);
  assert.equal(res.checks.requiresAccessToken, true);
  assert.equal(res.checks.requiresSuccessUrl, true);
  assert.equal(res.checks.mapsBlueprintExplicitly, true);
  assert.equal(res.checks.supportsSandboxIsolation, true);
});
