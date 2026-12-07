import { spawnSync } from 'node:child_process';
import {
    mkdirSync,
    readFileSync,
    writeFileSync,
    appendFileSync,
    openSync,
    closeSync,
    rmSync
} from 'node:fs';
import { performance } from 'node:perf_hooks';

const mode = process.argv[2] ?? 'full';

const unitReport = 'test-results/unit-results.json';
const browserReport = 'test-results/browser-results.json';
const pwaReport = 'pwa-test-results/results.json';

const stages = {
    format: {
        name: 'Formatting',
        command: 'format:check',
        log: 'format'
    },
    typecheck: {
        name: 'Type checking',
        command: 'typecheck',
        log: 'typecheck'
    },
    lint: {
        name: 'Lint',
        command: 'lint',
        log: 'lint'
    },
    duplicates: {
        name: 'Dataset validation',
        command: 'check:duplicates',
        log: 'datasets'
    },
    discovery: {
        name: 'Test discovery',
        command: 'test:discover',
        log: 'discovery'
    },
    unit: {
        name: 'Unit tests',
        command: 'test',
        log: 'unit',
        report: unitReport,
        reportType: 'vitest'
    },
    build: {
        name: 'Production build',
        command: 'exec',
        args: ['--', 'vite', 'build'],
        direct: true,
        log: 'build'
    },
    browser: {
        name: 'Browser tests',
        command: 'test:browser:build',
        log: 'browser',
        report: browserReport,
        reportType: 'playwright'
    },
    prepare: {
        name: 'PWA build preparation',
        command: 'pwa:prepare',
        log: 'pwa-build'
    },
    pwa: {
        name: 'PWA lifecycle',
        command: 'test:pwa',
        log: 'pwa',
        report: pwaReport,
        reportType: 'playwright'
    },
    repeat: {
        name: 'PWA reliability',
        command: 'test:pwa',
        args: ['--', '--repeat-each=3'],
        log: 'pwa-repeat',
        report: pwaReport,
        reportType: 'playwright'
    },
    compatibility: {
        name: 'Browser compatibility',
        command: 'test:browser',
        log: 'compatibility',
        report: browserReport,
        reportType: 'playwright'
    },
    performance: {
        name: 'Performance measurement',
        command: 'performance:measure',
        log: 'performance'
    }
};

const quick = [
    'format',
    'typecheck',
    'lint',
    'duplicates',
    'discovery',
    'unit',
    'build',
    'browser'
];

const plans = {
    full: [...quick, 'prepare', 'pwa'],
    quick,
    pwa: ['prepare', 'pwa'],
    repeat: ['prepare', 'repeat'],
    compatibility: [...quick.filter(stage => stage !== 'browser'), 'compatibility'],
    performance: [...quick.filter(stage => stage !== 'browser'), 'performance'],
    build: quick.filter(stage => stage !== 'browser'),
    browser: ['browser']
};

if (!Object.hasOwn(plans, mode)) {
    console.error(`Unknown verification mode: ${mode}`);
    console.error(`Available modes: ${Object.keys(plans).join(', ')}`);
    process.exit(2);
}

const logDir = 'logs';
const fullLog = `${logDir}/verify.log`;
const errorLog = `${logDir}/errors.log`;

mkdirSync(logDir, { recursive: true });

rmSync(errorLog, { force: true });

writeFileSync(
    fullLog,
    `NPCinator verification: ${mode}\n` + `Started: ${new Date().toISOString()}\n`
);

const totals = {
    passed: 0,
    failed: 0,
    skipped: 0,
    flaky: 0,
    todo: 0,
    runnerErrors: 0
};

const started = performance.now();

function readReport(stage) {
    if (!stage.report) return null;

    const report = JSON.parse(readFileSync(stage.report, 'utf8'));

    if (stage.reportType === 'vitest') {
        return {
            passed: report.numPassedTests,
            failed: report.numFailedTests,
            skipped: report.numPendingTests ?? 0,
            flaky: 0,
            todo: report.numTodoTests ?? 0,
            runnerErrors: 0
        };
    }

    const stats = report.stats;

    return {
        passed: stats.expected,
        failed: stats.unexpected,
        skipped: stats.skipped,
        flaky: stats.flaky,
        todo: 0,
        runnerErrors: report.errors?.length ?? 0
    };
}

function record(message) {
    console.log(message);
    appendFileSync(fullLog, `${message}\n`);
}

function runStage(stage) {
    const stageLog = `${logDir}/${stage.log}.log`;

    if (stage.report) {
        rmSync(stage.report, { force: true });
    }

    const args = stage.direct
        ? [stage.command, ...(stage.args ?? [])]
        : ['run', stage.command, ...(stage.args ?? [])];

    const command = `npm ${args.join(' ')}`;

    const stageStarted = performance.now();

    writeFileSync(stageLog, `${command}\n\n`);

    const fd = openSync(stageLog, 'a');

    let result;

    try {
        result = spawnSync('npm', args, {
            stdio: ['ignore', fd, fd],
            env: {
                ...process.env,
                NO_COLOR: '1',
                FORCE_COLOR: '0'
            }
        });
    } finally {
        closeSync(fd);
    }

    let status = result.status ?? 1;

    if (result.error || result.signal) {
        appendFileSync(stageLog, `\nRunner error: ${result.error?.message ?? result.signal}\n`);
    }

    let summary = null;

    if (stage.report) {
        try {
            summary = readReport(stage);

            for (const key of Object.keys(totals)) {
                totals[key] += summary[key];
            }

            if (summary.failed || summary.runnerErrors || summary.flaky) {
                status = status || 1;
            }
        } catch (error) {
            appendFileSync(stageLog, `\nTest report unavailable: ${error.message}\n`);

            status = status || 1;
        }
    }

    const duration = ((performance.now() - stageStarted) / 1000).toFixed(1);

    const details = summary
        ? ` — ${summary.passed} passed, ` +
          `${summary.failed} failed` +
          (summary.skipped ? `, ${summary.skipped} skipped` : '') +
          (summary.flaky ? `, ${summary.flaky} flaky` : '') +
          (summary.todo ? `, ${summary.todo} todo` : '') +
          (summary.runnerErrors ? `, ${summary.runnerErrors} runner errors` : '')
        : '';

    const output = readFileSync(stageLog, 'utf8');

    appendFileSync(fullLog, `\n--- ${stage.name} ---\n${output}\n`);

    record(`${status === 0 ? 'PASS' : 'FAIL'}  ` + `${stage.name}${details} (${duration}s)`);

    if (status !== 0) {
        console.error(output.trimEnd().split('\n').slice(-20).join('\n'));

        writeFileSync(
            errorLog,
            `FAILED: ${stage.name}\n` +
                `Command: ${command}\n` +
                `Exit code: ${status}\n` +
                `Source log: ${stageLog}\n\n` +
                output
        );
    }

    return status;
}

console.log('');
record('NPCINATOR — VERIFICATION');
record(`Mode: ${mode}`);
record('----------------------------------------');

let exitCode = 0;
let completed = 0;

for (const key of plans[mode]) {
    exitCode = runStage(stages[key]);

    if (exitCode !== 0) break;

    completed++;
}

const duration = ((performance.now() - started) / 1000).toFixed(1);

record('----------------------------------------');

record(`Result: ${exitCode === 0 ? 'PASS' : 'FAIL'}`);

record(`Stages: ${completed}/${plans[mode].length} passed`);

record(`Tests passed: ${totals.passed}`);
record(`Tests failed: ${totals.failed}`);

if (totals.skipped) {
    record(`Tests skipped: ${totals.skipped}`);
}

if (totals.flaky) {
    record(`Flaky tests: ${totals.flaky}`);
}

if (totals.todo) {
    record(`Todo tests: ${totals.todo}`);
}

if (totals.runnerErrors) {
    record(`Runner errors: ${totals.runnerErrors}`);
}

record(`Duration: ${duration}s`);

if (exitCode !== 0) {
    record(`Failure details: ${errorLog}`);
}

record(`Full report: ${fullLog}`);

process.exitCode = exitCode;
