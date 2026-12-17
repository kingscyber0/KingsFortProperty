const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../../..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('renderer API base uses same-origin proxy in development and loopback API in production', () => {
  const source = read('apps/desktop/src/renderer/api-base.ts');
  assert.match(source, /import\.meta\.env\.DEV \? ['"]\/api['"] : ['"]http:\/\/127\.0\.0\.1:4310\/api['"]/);
});

test('Vite binds preview externally and proxies API to loopback with an API-allowed Origin', () => {
  const source = read('apps/desktop/vite.config.ts');
  assert.match(source, /host:\s*['"]0\.0\.0\.0['"]/);
  assert.match(source, /['"]\/api['"]:\s*\{\s*target:\s*['"]http:\/\/127\.0\.0\.1:4310['"]/);
  assert.match(source, /setHeader\(['"]origin['"],\s*['"]http:\/\/127\.0\.0\.1:5173['"]\)/);
});

test('renderer callers use shared API configuration and CSP remains constrained', () => {
  for (const file of ['apps/desktop/src/renderer/src.tsx','apps/desktop/src/renderer/modules/PropertiesPage.tsx','apps/desktop/src/renderer/modules/CompanySettingsPage.tsx','apps/desktop/src/renderer/modules/StaffPage.tsx']) {
    assert.doesNotMatch(read(file), /http:\/\/127\.0\.0\.1:4310/);
    assert.match(read(file), /api-base/);
  }
  const html = read('apps/desktop/src/renderer/index.html');
  assert.match(html, /connect-src 'self' http:\/\/127\.0\.0\.1:4310 https:/);
  assert.doesNotMatch(html, /connect-src[^;]*\*/);
});
