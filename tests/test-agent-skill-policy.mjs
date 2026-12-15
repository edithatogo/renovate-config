import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

// Use the same pinned Renovate installation as the native config validator.
const require = createRequire(import.meta.url);
const renovate = dirname(require.resolve('renovate/package.json'));
const { init } = await import(pathToFileURL(join(renovate, 'dist/logger/index.js')));
await init();
const { applyPackageRules } = await import(pathToFileURL(join(renovate, 'dist/util/package-rules/index.js')));
const { mergeChildConfig } = await import(pathToFileURL(join(renovate, 'dist/config/utils.js')));
const { regexEngineStatus } = await import(pathToFileURL(join(renovate, 'dist/util/regex.js')));
const preset = JSON.parse(await readFile(new URL('../default.json', import.meta.url), 'utf8'));

async function effective(dependency, config = preset) {
  return applyPackageRules({ ...config, ...dependency }, 'test');
}

const skills = [
  { manager: 'git-submodules', depName: '.repo-tools/conductor' },
  { manager: 'git-submodules', depName: '.repo-tools/ponytail' },
  { manager: 'git-submodules', depName: '.agents/plugins/conductor' },
  { manager: 'git-submodules', depName: '.agents/skills/local-review' },
  { manager: 'git-submodules', depName: 'nested/.agents/plugins/custom-skills' },
  { manager: 'apm', depName: 'example/review-skills' },
  { manager: 'npm', depName: 'review-alias', packageName: '@dietrichgebert/ponytail' },
];

test('skill updates override inherited automerge without disabling discovery', async () => {
  assert.equal(regexEngineStatus.type, 'available', 'Use Renovate with its native RE2 dependency installed');
  const inherited = mergeChildConfig({ automerge: true, platformAutomerge: true }, preset);
  for (const dependency of skills) {
    for (const updateType of ['digest', 'pin', 'patch', 'minor', 'major']) {
      const result = await effective({ ...dependency, updateType }, inherited);
      const name = `${dependency.manager}:${dependency.depName}:${updateType}`;
      assert.equal(result.automerge, false, name);
      assert.equal(result.platformAutomerge, false, name);
      assert.notEqual(result.enabled, false, name);
      assert.equal(result.skipReason, undefined, name);
    }
  }
});

test('ordinary dependencies keep the existing low-risk update policy', async () => {
  for (const dependency of [
    { manager: 'git-submodules', depName: '.repo-tools/math-library' },
    { manager: 'git-submodules', depName: 'vendor/ponytail' },
    { manager: 'git-submodules', depName: '.agents/plugin-tools/conductor' },
    { manager: 'npm', depName: 'conductor', packageName: 'conductor' },
    { manager: 'npm', depName: 'typescript', packageName: 'typescript' },
    { manager: 'github-actions', depName: 'actions/checkout', packageName: 'actions/checkout' },
  ]) {
    for (const updateType of ['digest', 'pin', 'patch']) {
      const result = await effective({ ...dependency, updateType });
      assert.equal(result.automerge, true, `${dependency.depName}:${updateType}`);
      assert.equal(result.platformAutomerge, true, `${dependency.depName}:${updateType}`);
    }
  }
});

test('unrelated consumer rules preserve skill review and explicit adoption remains possible', async () => {
  const consumer = mergeChildConfig(preset, {
    packageRules: [{ matchManagers: ['github-actions'], groupName: 'consumer actions' }],
  });
  const dependency = { manager: 'apm', depName: 'example/review-skills', updateType: 'patch' };
  assert.equal((await effective(dependency, consumer)).automerge, false);
  const qualified = mergeChildConfig(consumer, {
    packageRules: [{
      matchManagers: ['apm'], matchDepNames: ['example/review-skills'],
      automerge: true, platformAutomerge: true,
    }],
  });
  assert.equal((await effective(dependency, qualified)).automerge, true);
  assert.equal((await effective({ ...dependency, depName: 'example/other-skills' }, qualified)).automerge, false);
});

test('discovery stays native and no manager allowlist or human reviewer is introduced', async () => {
  assert.equal(preset['git-submodules'].enabled, true);
  assert.equal(preset.enabledManagers, undefined);
  const result = await effective({ manager: 'apm', depName: 'example/review-skills', updateType: 'patch' });
  assert.equal(result.reviewers, undefined);
  assert.equal(result.requiredApprovingReviewCount, undefined);
  assert.notEqual(result.dependencyDashboardApproval, true);
});
