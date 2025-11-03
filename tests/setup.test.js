import { test } from 'node:test';
import assert from 'node:assert';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

test('project structure exists', () => {
  const dirs = [
    'src/agents',
    'src/pipelines',
    'src/processors',
    'src/utils',
    'src/config',
    'documents',
    'processed',
    'tests'
  ];

  dirs.forEach(dir => {
    const path = resolve(process.cwd(), dir);
    assert.ok(existsSync(path), `Directory ${dir} should exist`);
  });
});

test('required files exist', () => {
  const files = [
    'package.json',
    'requirements.txt',
    '.env.example',
    '.gitignore',
    'README.md',
    'src/index.js'
  ];

  files.forEach(file => {
    const path = resolve(process.cwd(), file);
    assert.ok(existsSync(path), `File ${file} should exist`);
  });
});

test('package.json is valid', async () => {
  const pkg = await import('../package.json', { with: { type: 'json' } });
  assert.ok(pkg.default.name, 'package.json should have a name');
  assert.ok(pkg.default.version, 'package.json should have a version');
  assert.ok(pkg.default.dependencies, 'package.json should have dependencies');
  assert.ok(pkg.default.dependencies['agentic-flow'], 'Should include agentic-flow');
});
