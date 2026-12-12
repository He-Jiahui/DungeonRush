// Compare test identities, not just counts. Repeated titles retain their file and multiplicity.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

function failures(log) {
  const text = readFileSync(log, 'utf8');
  const total = Number(text.match(/^ℹ fail (\d+)/m)?.[1]);
  const names = [];
  let file;
  for (const line of text.split('\n')) {
    if (line.startsWith('test at ')) file = line.slice(8).replace(/:\d+(:\d+)?$/, '');
    if (file && line.startsWith('✖ ')) {
      names.push(`${file} | ${line.slice(2).replace(/ \([\d.]+ms\)$/, '')}`);
      file = undefined;
    }
  }
  assert.equal(names.length, total, `incomplete log or unsupported reporter: ${log}`);
  return names.sort();
}
const [base, candidate] = process.argv.slice(2);
const before = base.endsWith('.txt') ? readFileSync(base, 'utf8').trimEnd().split('\n') : failures(base);
if (!candidate) console.log(before.join('\n'));
else {
  const after = failures(candidate);
  const added = after.filter(name => {
    const i = before.indexOf(name);
    if (i < 0) return true;
    before.splice(i, 1);
    return false;
  });
  console.log({ failures: after.length, fixed: before.length, added });
  assert.equal(added.length, 0);
}
