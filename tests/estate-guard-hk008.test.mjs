import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { isRelativeHookCommand, scanRepo } from '../.claude/ci/estate-guard-scan.mjs';

// HK008: a hook command whose .claude/hooks/ path depends on the working
// directory breaks after any `cd`. Anchored forms must pass; relative ones flag.
const ANCHORED = [
  'python3 "$CLAUDE_PROJECT_DIR"/.claude/hooks/estate-guard-gate.py',
  'python3 "$CLAUDE_PROJECT_DIR/.claude/hooks/estate-guard-gate.py"',
  'python3 ${CLAUDE_PROJECT_DIR}/.claude/hooks/estate-guard-gate.py',
  'node "${CLAUDE_PROJECT_DIR}"/.claude/hooks/web-stop.mjs',
  'bash $HOME/.claude/hooks/x.sh',
  'bash "${HOME}"/.claude/hooks/x.sh',
  'bash ~/.claude/hooks/x.sh',
  'python3 /opt/repo/.claude/hooks/x.py',
  'python3 C:/repo/.claude/hooks/x.py',
  "python3 'C:\\repo\\.claude/hooks/x.py'",
  'python3 "/Users/me/My Projects/site/.claude/hooks/x.py"',
  'python3 "$CLAUDE_PROJECT_DIR/My Projects/.claude/hooks/x.py"',
  'node --hook="$CLAUDE_PROJECT_DIR"/.claude/hooks/x.mjs',
  'echo no hooks here',
];

const RELATIVE = [
  'python3 .claude/hooks/x.py',
  'python3 ./.claude/hooks/x.py',
  'python3 ././.claude/hooks/x.py',
  'python3 ../.claude/hooks/x.py',
  'python3 .claude//hooks/x.py',
  'python3 ./.claude/./hooks/x.py',
  'python3 "$PWD"/.claude/hooks/x.py',
  'python3 $PWD/.claude/hooks/x.py',
  'python3 "$(pwd)"/.claude/hooks/x.py',
  'python3 $(pwd)/.claude/hooks/x.py',
  'python3 `pwd`/.claude/hooks/x.py',
  'python3 ${CLAUDE_PROJECT_DIR:-.}/.claude/hooks/x.py',
  'python3 "${CLAUDE_PROJECT_DIR:-.}/.claude/hooks/x.py"',
  'python3 ".claude/hooks/x.py"',
  "python3 '.claude/hooks/x.py'",
  'node --hook=.claude/hooks/x.mjs',
  'cd /repo && python3 .claude/hooks/x.py',
  'python3 "$CLAUDE_PROJECT_DIR"/.claude/hooks/a.py; python3 .claude/hooks/b.py',
  'python3 $CLAUDE_PROJECT_DIRX/.claude/hooks/x.py',
  "python3 '$CLAUDE_PROJECT_DIR/.claude/hooks/x.py'",
  'python3 "~/.claude/hooks/x.py"',
  'python3 \\$CLAUDE_PROJECT_DIR/.claude/hooks/x.py',
  'python3 \\~/.claude/hooks/x.py',
];

for (const cmd of ANCHORED) {
  test(`HK008 anchored: ${cmd}`, () => assert.equal(isRelativeHookCommand(cmd), false));
}
for (const cmd of RELATIVE) {
  test(`HK008 relative: ${cmd}`, () => assert.equal(isRelativeHookCommand(cmd), true));
}

test('HK008 scans an ignored local settings file', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'agenticincome-hk008-'));
  try {
    execFileSync('git', ['init', '-q'], { cwd: root });
    mkdirSync(path.join(root, '.claude'), { recursive: true });
    writeFileSync(path.join(root, '.gitignore'), '.claude/settings.local.json\n');
    writeFileSync(
      path.join(root, '.claude/settings.local.json'),
      JSON.stringify({
        hooks: {
          PreToolUse: [{ hooks: [{ type: 'command', command: 'python3 .claude/hooks/estate-guard-gate.py' }] }],
        },
      }),
    );
    const report = scanRepo(root);
    assert.ok(report.findings.some((f) => f.rule === 'HK008' && f.file === '.claude/settings.local.json'));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
