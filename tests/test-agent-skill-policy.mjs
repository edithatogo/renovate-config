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
const { getConfig } = await import(pathToFileURL(join(renovate, 'dist/config/defaults.js')));
const { resolveConfigPresets } = await import(pathToFileURL(join(renovate, 'dist/config/presets/index.js')));
const { regexEngineStatus } = await import(pathToFileURL(join(renovate, 'dist/util/regex.js')));
const preset = JSON.parse(await readFile(new URL('../default.json', import.meta.url), 'utf8'));
const { config: resolved } = await resolveConfigPresets(preset);
const config = mergeChildConfig(getConfig(), resolved);

async function effective(dependency, policy = config) {
  return applyPackageRules({ ...policy, ...dependency }, 'test');
}

const skills = [
  { manager: 'git-submodules', depName: '.repo-tools/conductor' },
  { manager: 'git-submodules', depName: '.repo-tools/ponytail' },
  { manager: 'git-submodules', depName: '.agents/plugins/conductor' },
  { manager: 'git-submodules', depName: '.agents/skills/local-review' },
  { manager: 'git-submodules', depName: 'nested/.agents/plugins/custom-skills' },
  { manager: 'apm', depName: 'example/review-skills' },
  { manager: 'apm', depName: 'edithatogo/authentext', datasource: 'github-digest' },
  { manager: 'apm', depName: 'DietrichGebert/ponytail/skills/ponytail', datasource: 'github-digest' },
  { manager: 'npm', depName: 'review-alias', packageName: '@dietrichgebert/ponytail' },
];

test('skill updates override inherited automerge without disabling discovery', async () => {
  assert.equal(regexEngineStatus.type, 'available', 'Use Renovate with its native RE2 dependency installed');
  const inherited = mergeChildConfig(config, { automerge: true, platformAutomerge: true });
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

test('skill source proposals stay separate from inherited dependency groups', async () => {
  for (const dependency of skills) {
    for (const updateType of ['digest', 'pin', 'patch', 'minor', 'major']) {
      const result = await effective({ ...dependency, updateType });
      const name = `${dependency.manager}:${dependency.depName}:${updateType}`;
      assert.equal(result.groupName, null, name);
      assert.equal(result.groupSlug, null, name);
    }
  }
});

test('ordinary updates retain their shared groups and churn limits', async () => {
  for (const dependency of [
    { manager: 'npm', depName: 'typescript', packageName: 'typescript' },
    { manager: 'git-submodules', depName: '.repo-tools/math-library' },
    { manager: 'git-submodules', depName: 'vendor/ponytail' },
    { manager: 'git-submodules', depName: '.agents/plugin-tools/conductor' },
  ]) {
    for (const updateType of ['digest', 'pin', 'patch', 'minor']) {
      const result = await effective({ ...dependency, updateType });
      const name = `${dependency.depName}:${updateType}`;
      assert.equal(result.groupName, 'all non-major dependencies', name);
      assert.equal(result.groupSlug, 'all-non-major', name);
    }
    const major = await effective({ ...dependency, updateType: 'major' });
    assert.equal(major.groupName, null, dependency.depName);
    assert.equal(major.groupSlug, null, dependency.depName);
    assert.equal(major.dependencyDashboardApproval, true, dependency.depName);
  }
  const action = await effective({
    manager: 'github-actions', depName: 'actions/checkout', updateType: 'digest',
  });
  assert.equal(action.groupName, 'github-actions');
  assert.equal(action.groupSlug, 'github-actions');
  assert.equal(config.prHourlyLimit, 2);
  assert.equal(config.prConcurrentLimit, 2);
  assert.equal(config.rebaseWhen, 'behind-base-branch');
});

test('unrelated consumer rules preserve skill review and explicit adoption remains possible', async () => {
  const consumer = mergeChildConfig(config, {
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
  assert.deepEqual(result.reviewers, []);
  assert.equal(result.requiredApprovingReviewCount, undefined);
  assert.notEqual(result.dependencyDashboardApproval, true);
});
