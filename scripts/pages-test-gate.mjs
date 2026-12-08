// Pages test gate (John t737u/t738u, 2026-12-08): run the full unit/integration suite exactly as `npm test`,
// but let timing / clear-time / numeric-balance failures be reported as NOTES instead of blocking the Pages
// build and deploy. Any other test failure (or a crashed runner) still fails the step.
//
// Usage: node scripts/pages-test-gate.mjs [test files...]   (defaults to tests/**/*.test.ts, as `npm test`)
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const junitPath = join(mkdtempSync(join(tmpdir(), 'pages-test-gate-')), 'junit.xml');
const testFiles = process.argv.slice(2);

const args = [
  '--import', 'tsx', '--test',
  '--test-reporter=spec', '--test-reporter-destination=stdout',
  '--test-reporter=junit', `--test-reporter-destination=${junitPath}`,
  ...(testFiles.length ? testFiles : ['tests/**/*.test.ts']),
];

const child = spawn(process.execPath, args, { stdio: 'inherit' });
const exitCode = await new Promise((resolve) => {
  child.on('error', (err) => { console.error(err); resolve(1); });
  child.on('close', (code, signal) => resolve(signal ? 1 : (code ?? 1)));
});

if (exitCode === 0) process.exit(0);

const decode = (s) => s
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&amp;/g, '&');

// Leaf test failures from the junit report: <testcase name="..." ...><failure type="..." message="...">
function leafFailures(xml) {
  const out = [];
  const re = /<testcase\b([^>]*?)(\/>|>([\s\S]*?)<\/testcase>)/g;
  let m;
  while ((m = re.exec(xml))) {
    const attrs = m[1];
    const body = m[3] ?? '';
    const nameM = /\bname="([^"]*)"/.exec(attrs);
    const failM = /<failure\b([^>]*)>/.exec(body);
    if (!failM) continue;
    const typeM = /\btype="([^"]*)"/.exec(failM[1]);
    const msgM = /\bmessage="([^"]*)"/.exec(failM[1]);
    const type = typeM ? decode(typeM[1]) : '';
    if (type === 'subtestsFailed') continue; // suite roll-up, not a leaf test
    out.push({
      name: nameM ? decode(nameM[1]) : '(unnamed)',
      type,
      message: msgM ? decode(msgM[1]) : '',
    });
  }
  return out;
}

// Timing / clear-time / numeric-balance signatures. Matched against "<test name>\n<failure message>".
const TIMING_OR_BALANCE = [
  /historical party clear/i,          // aemClearTime: within 10% of historical party clear
  /clears on the clock/i,             // roads: starter party/solo timed clear
  /\brun overtime\b|\novertime:/i,     // botRun / classRuns overtime
  /founding seat/i,                   // classRuns: party time off the founding seat by X%
  /never clearly faster than bringing companions/i,
  /solo too slow/i,
  /clears depth \d+ and depth \d+ in time/i,
  /took \d+ s of \d+/i,
  /sits in the [\w-]+ band/i,          // dummy dps/hps balance bands
  /near the (tank|damage|healer) baseline/i,
  /sustained (single-target )?(dps|damage|healing)/i,
];

// Failures that are gameplay/correctness even inside a timing-named test stay blocking.
const ALWAYS_BLOCKING = [
  /must complete the dungeon/i,
  /run did not complete/i,
  /final boss not defeated/i,
  /never reached phase 3/i,
  /deaths:/i,
  /non-finite position/i,
];

function isTimingOrBalance(f) {
  if (f.type && f.type !== 'testCodeFailure') return false; // hooks, cancellation, etc.
  const text = `${f.name}\n${f.message}`;
  if (ALWAYS_BLOCKING.some((re) => re.test(f.message))) return false;
  return TIMING_OR_BALANCE.some((re) => re.test(text));
}

if (!existsSync(junitPath)) {
  console.error(`Pages test gate: tests exited ${exitCode} and no junit report was written; failing.`);
  process.exit(exitCode);
}
const failures = leafFailures(readFileSync(junitPath, 'utf8'));
if (failures.length === 0) {
  console.error(`Pages test gate: tests exited ${exitCode} but no leaf test failure was found (runner crash?); failing.`);
  process.exit(exitCode);
}

const notes = failures.filter(isTimingOrBalance);
const blocking = failures.filter((f) => !isTimingOrBalance(f));
const oneLine = (s) => s.replace(/\s+/g, ' ').trim();

for (const f of notes) {
  console.log(`::warning title=Pages test gate NOTE (timing/balance, non-blocking)::${f.name} — ${oneLine(f.message)}`);
}
for (const f of blocking) {
  console.log(`::error title=Pages test gate blocking failure::${f.name} — ${oneLine(f.message)}`);
}
console.log(`Pages test gate: ${failures.length} failing test(s); ${notes.length} timing/balance NOTE(s) ignored for deploy; ${blocking.length} blocking.`);

process.exit(blocking.length === 0 ? 0 : 1);
