// Zero Raw Locators Policy – static check for S13
// Usage: node scripts/check-hygiene.mjs [files...]
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const SPEC_DIRS = [
  'tests/task-tracker',
  'tests/s13',
  'tests/todomvc',
  'tests/saucedemo',
];
const PAGE_DIRS = ['tests/pages'];
const EXCLUDED = ['tests/s13/01-inainte'];

const TEST_RULES = [
  ['page.getBy', 'direct locator on the page'],
  ['page.goto', 'direct navigation, use goto() from the class'],
  ['.locator(', 'CSS/XPath locator in a test'],
  ['.nth(', 'fragile index'],
  ['waitForTimeout', 'fixed pause'],
  ['force: true', 'forced click'],
  ['expect(await', 'snapshot-style check'],
];
const CLASS_RULES = [
  ['expect(', 'assertion in the page class'],
  ['test(', 'test defined in the page class'],
];

const normalize = (filePath) => filePath.replaceAll('\\', '/');

function listFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const filePath = join(dir, entry.name);
    return entry.isDirectory() ? listFiles(filePath) : [filePath];
  });
}

function defaults() {
  const tests = SPEC_DIRS.flatMap(listFiles)
    .filter((f) => f.endsWith('.spec.ts'));
  const classes = PAGE_DIRS.flatMap(listFiles)
    .filter((f) => f.endsWith('.ts'));
  return [...tests, ...classes]
    .map(normalize)
    .filter((f) => !EXCLUDED.some((e) => f.startsWith(e)));
}

const args = process.argv.slice(2).map(normalize);
const files = args.length > 0 ? args : defaults();
const isClass = (f) => f.includes('/pages/') || !f.endsWith('.spec.ts');

let problems = 0;
for (const file of files) {
  const rules = isClass(file) ? CLASS_RULES : TEST_RULES;
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  lines.forEach((line, i) => {
    for (const [pattern, reason] of rules) {
      if (line.includes(pattern)) {
        problems++;
        console.log(`✗ ${file}:${i + 1} – ${pattern} (${reason})`);
      }
    }
  });
}

if (problems > 0) {
  console.log(`\n${problems} problem(s) found.`);
  process.exit(1);
}
console.log(`✓ Hygiene OK: ${files.length} files checked.`);
