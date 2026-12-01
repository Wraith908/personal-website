import { readFile } from 'node:fs/promises';

const mode = process.argv[2];
const exitCode = Number(process.argv[3]);

console.log('');
console.log('========================================');
console.log('FINAL TEST SUMMARY');
console.log('========================================');

try {
    if (mode === 'build') {
        const report = JSON.parse(await readFile('test-results/unit-results.json', 'utf8'));

        console.log(`Unit tests: ${report.numPassedTests} of ${report.numTotalTests} passed`);
        console.log(`Failed:     ${report.numFailedTests}`);
        console.log(`Skipped:    ${report.numPendingTests}`);
        console.log(`Todo:       ${report.numTodoTests ?? 0}`);
    } else {
        const report = JSON.parse(await readFile('test-results/browser-results.json', 'utf8'));

        const stats = report.stats;

        const total = stats.expected + stats.unexpected + stats.flaky + stats.skipped;

        console.log(`Browser tests: ${stats.expected} of ${total} passed`);
        console.log(`Failed:        ${stats.unexpected}`);
        console.log(`Skipped:       ${stats.skipped}`);
        console.log(`Flaky:         ${stats.flaky}`);
        console.log(`Duration:      ${(stats.duration / 1000).toFixed(1)}s`);

        if (report.errors?.length) {
            console.log(`Runner errors: ${report.errors.length}`);
        }
    }
} catch {
    console.log('Structured test results unavailable.');
    console.log('Check the preceding log for the failure.');
}

console.log(`Result: ${exitCode === 0 ? 'PASS' : 'FAIL'}`);
console.log(`Exit code: ${exitCode}`);
console.log('========================================');
