import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

// Resolve and evaluate policy with the same native Renovate as the validator.
const require = createRequire(import.meta.url);
const renovate = dirname(require.resolve('renovate/package.json'));
const { init } = await import(pathToFileURL(join(renovate, 'dist/logger/index.js')));
await init();
const { getConfig } = await import(pathToFileURL(join(renovate, 'dist/config/defaults.js')));
const { resolveConfigPresets } = await import(pathToFileURL(join(renovate, 'dist/config/presets/index.js')));
const { mergeChildConfig } = await import(pathToFileURL(join(renovate, 'dist/config/utils.js')));
const { applyPackageRules } = await import(pathToFileURL(join(renovate, 'dist/util/package-rules/index.js')));
const { checkMinimumReleaseAge } = await import(pathToFileURL(join(renovate, 'dist/util/minimum-release-age.js')));
const preset = JSON.parse(await readFile(new URL('../default.json', import.meta.url), 'utf8'));
const careops = JSON.parse(await readFile(new URL('../careops-dev.json', import.meta.url), 'utf8'));
const { config: resolved } = await resolveConfigPresets(preset);
const config = mergeChildConfig(getConfig(), resolved);
const release = (days) => new Date(Date.now() - days * 86400000).toISOString();
const dependencies = [
  { datasource: 'npm', manager: 'npm', depName: 'example', packageName: 'example' },
  { datasource: 'pypi', manager: 'pip_requirements', depName: 'example', packageName: 'example' },
  { datasource: 'crate', manager: 'cargo', depName: 'example', packageName: 'example' },
];

async function effective(dependency, policy = config) {
  return applyPackageRules({ ...policy, ...dependency }, 'test');
}

test('routine package versions wait for age evidence before branch eligibility', async () => {
  for (const dependency of dependencies) {
    for (const updateType of ['patch', 'minor', 'major']) {
      const result = await effective({ ...dependency, updateType });
      const name = `${dependency.datasource}:${updateType}`;
      assert.equal(result.minimumReleaseAge, '3 days', name);
      assert.equal(result.internalChecksFilter, 'strict', name);
      assert.equal(checkMinimumReleaseAge(result, release(1)).isPending, true, name);
      assert.equal(checkMinimumReleaseAge(result, release(4)).isPending, false, name);
      assert.equal(checkMinimumReleaseAge(result, undefined).isPending, true, name);
    }
  }
});

test('security force bypasses the cooldown and schedule without bypassing skill review', async () => {
  for (const dependency of [
    ...dependencies,
    { datasource: 'npm', manager: 'npm', depName: '@dietrichgebert/ponytail', packageName: '@dietrichgebert/ponytail' },
  ]) {
    // Renovate's alert detector attaches these fields to a matching package rule.
    const result = await effective({
      ...dependency, updateType: 'major', isVulnerabilityAlert: true,
      force: config.vulnerabilityAlerts,
    });
    assert.equal(result.minimumReleaseAge, null, dependency.datasource);
    assert.equal(checkMinimumReleaseAge(result, release(0)).isPending, false);
    assert.deepEqual(result.schedule, []);
    assert.equal(result.dependencyDashboardApproval, false);
    assert.equal(result.prCreation, 'immediate');
    if (dependency.packageName === '@dietrichgebert/ponytail') {
      assert.equal(result.automerge, false);
      assert.equal(result.platformAutomerge, false);
    }
  }
});

test('native unsupported types and unrelated datasources remain eligible', async () => {
  for (const dependency of dependencies) {
    for (const updateType of ['pin', 'replacement', 'lockFileMaintenance', 'bump', 'lockfileUpdate', 'rollback']) {
      const result = await effective({ ...dependency, updateType });
      assert.equal(checkMinimumReleaseAge(result, undefined).isPending, false);
      assert.ok(result.prBodyNotes.some((note) => note.includes('Minimum Release Age')));
    }
  }
  for (const dependency of [
    { datasource: 'github-tags', manager: 'github-actions', depName: 'actions/checkout' },
    { datasource: 'git-refs', manager: 'git-submodules', depName: '.repo-tools/conductor' },
  ]) {
    const result = await effective({ ...dependency, updateType: 'digest' });
    assert.equal(checkMinimumReleaseAge(result, undefined).isPending, false);
  }
});

test('the explicit CareOps development opt-out still requires verification', async () => {
  const consumer = mergeChildConfig(config, careops);
  for (const dependency of dependencies) {
    const result = await effective({ ...dependency, updateType: 'patch' }, consumer);
    assert.equal(checkMinimumReleaseAge(result, release(0)).isPending, false);
    assert.equal(result.automerge, false);
  }
});
