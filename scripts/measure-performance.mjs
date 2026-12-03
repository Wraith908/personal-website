import { chromium } from '@playwright/test';
import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { gzipSync, brotliCompressSync } from 'node:zlib';
import { execFileSync, spawn } from 'node:child_process';
import { cpus, totalmem, platform, arch } from 'node:os';

const url = 'http://127.0.0.1:4181';
const directory = 'performance-results';
const seed = 604;
const sampleCount = 5;
const collectionSizes = [1, 10, 50, 100];

function git(...args) {
    return execFileSync('git', args, {
        encoding: 'utf8'
    }).trim();
}

function round(value) {
    return Math.round(value * 100) / 100;
}

function summarise(values) {
    const sorted = [...values].sort((a, b) => a - b);

    return {
        min: round(sorted[0]),
        median: round(sorted[Math.floor(sorted.length / 2)]),
        max: round(sorted[sorted.length - 1]),
        samples: values.map(round)
    };
}

async function listFiles(directory) {
    const entries = await readdir(directory, {
        withFileTypes: true
    });

    const files = [];

    for (const entry of entries) {
        const path = join(directory, entry.name);

        if (entry.isDirectory()) {
            files.push(...(await listFiles(path)));
        } else {
            files.push(path);
        }
    }

    return files;
}

async function measureAssets() {
    const files = await listFiles('dist');
    const assets = [];

    for (const path of files.sort()) {
        const content = await readFile(path);

        assets.push({
            path,
            type: extname(path) || 'other',
            bytes: content.length,
            gzipBytes: gzipSync(content).length,
            brotliBytes: brotliCompressSync(content).length
        });
    }

    const totals = {};

    for (const asset of assets) {
        const total = (totals[asset.type] ??= {
            files: 0,
            bytes: 0,
            gzipBytes: 0,
            brotliBytes: 0
        });

        total.files++;
        total.bytes += asset.bytes;
        total.gzipBytes += asset.gzipBytes;
        total.brotliBytes += asset.brotliBytes;
    }

    return {
        files: assets,
        totals
    };
}

async function createContext(browser) {
    const context = await browser.newContext({
        viewport: {
            width: 1440,
            height: 900
        },
        serviceWorkers: 'block',
        reducedMotion: 'reduce',
        deviceScaleFactor: 1
    });

    await context.addInitScript(initialSeed => {
        let state = initialSeed;

        Math.random = () => {
            state = (Math.imul(state, 1664525) + 1013904223) >>> 0;

            return state / 4294967296;
        };
    }, seed);

    return context;
}

async function measureLoading(browser) {
    const samples = [];

    for (let i = 0; i < sampleCount; i++) {
        const context = await createContext(browser);

        try {
            const page = await context.newPage();

            await page.goto(url, {
                waitUntil: 'load'
            });

            await page
                .getByRole('button', {
                    name: 'Scry',
                    exact: true
                })
                .waitFor();
            const fontReadyObservedMs = await page.evaluate(async () => {
                await document.fonts.ready;
                return performance.now();
            });
            await page
                .waitForFunction(
                    () => performance.getEntriesByName('first-contentful-paint').length > 0,
                    null,
                    {
                        timeout: 5000
                    }
                )
                .catch(() => {
                    console.warn('First Contentful Paint unavailable');
                });
            const metrics = await page.evaluate(async () => {
                const navigation = performance.getEntriesByType('navigation')[0];

                const paint = performance.getEntriesByName('first-contentful-paint')[0];

                return {
                    domReadyMs: navigation.domContentLoadedEventEnd,
                    loadMs: navigation.loadEventEnd,
                    firstContentfulPaintMs: paint?.startTime ?? null,
                    resourceTransferBytes: performance
                        .getEntriesByType('resource')
                        .reduce((sum, entry) => sum + entry.transferSize, 0)
                };
            });
            samples.push({
                ...metrics,
                fontReadyObservedMs
            });
        } finally {
            await context.close();
        }
    }

    const summary = {};

    for (const key of Object.keys(samples[0])) {
        const values = samples.map(sample => sample[key]).filter(value => Number.isFinite(value));

        summary[key] = values.length ? summarise(values) : null;
    }

    return {
        samples,
        summary
    };
}

async function measureInteraction(page, action) {
    return page.evaluate(async action => {
        const selector =
            action === 'generate' ? '.scry-button' : '.card [aria-label="Re-roll goal"]';

        const button = document.querySelector(selector);

        if (!button) {
            throw new Error(`Missing interaction control: ${selector}`);
        }

        const start = performance.now();

        button.click();

        await new Promise(resolve => {
            requestAnimationFrame(() => {
                requestAnimationFrame(resolve);
            });
        });

        return performance.now() - start;
    }, action);
}

async function measureCollection(browser) {
    const context = await createContext(browser);

    try {
        const page = await context.newPage();

        await page.goto(url);
        await page.evaluate(() => document.fonts.ready);

        const results = [];
        const session = await context.newCDPSession(page);

        await session.send('Performance.enable');

        for (const size of collectionSizes) {
            await page.evaluate(async target => {
                const button = document.querySelector('.scry-button');

                while (document.querySelectorAll('.card').length < target) {
                    const before = document.querySelectorAll('.card').length;

                    button.click();

                    await new Promise(resolve => requestAnimationFrame(resolve));

                    const after = document.querySelectorAll('.card').length;

                    if (after !== before + 1) {
                        throw new Error('Unexpected generation result');
                    }
                }
            }, size);

            const generation = [];
            const reroll = [];

            for (let i = 0; i < sampleCount; i++) {
                generation.push(await measureInteraction(page, 'generate'));

                await page.evaluate(async () => {
                    const button = document.querySelector('.card [aria-label="Delete NPC"]');

                    button.click();

                    await new Promise(resolve => requestAnimationFrame(resolve));

                    document.querySelector('.undo-dismiss').click();

                    await new Promise(resolve => requestAnimationFrame(resolve));
                });

                reroll.push(await measureInteraction(page, 'reroll'));
            }

            const dom = await page.evaluate(() => ({
                cards: document.querySelectorAll('.card').length,
                elements: document.querySelectorAll('*').length
            }));

            if (dom.cards !== size) {
                throw new Error('Unexpected collection size');
            }

            const { metrics } = await session.send('Performance.getMetrics');

            const heapBytes =
                metrics.find(metric => metric.name === 'JSHeapUsedSize')?.value ?? null;

            results.push({
                collectionSize: size,
                generationMs: summarise(generation),
                rerollMs: summarise(reroll),
                domElements: dom.elements,
                heapBytes
            });
        }

        return results;
    } finally {
        await context.close();
    }
}

const packageInfo = JSON.parse(await readFile('package.json', 'utf8'));

const commit = git('rev-parse', 'HEAD');
const dirty = Boolean(git('status', '--porcelain'));

const assets = await measureAssets();

await mkdir(directory, {
    recursive: true
});

const server = spawn(
    'node',
    [
        'node_modules/vite/bin/vite.js',
        'preview',
        '--host',
        '127.0.0.1',
        '--port',
        '4181',
        '--strictPort'
    ],
    {
        stdio: 'inherit'
    }
);

let browser;

try {
    let ready = false;

    for (let attempt = 0; attempt < 40; attempt++) {
        if (server.exitCode !== null) {
            throw new Error('Preview server stopped');
        }

        try {
            const response = await fetch(url, {
                signal: AbortSignal.timeout(1000)
            });

            if (response.ok) {
                ready = true;
                break;
            }
        } catch {
            // Wait for preview server.
        }

        await new Promise(resolve => setTimeout(resolve, 250));
    }

    if (!ready) {
        throw new Error('Preview server unavailable');
    }

    browser = await chromium.launch();

    const loading = await measureLoading(browser);
    const collection = await measureCollection(browser);

    const report = {
        measuredAt: new Date().toISOString(),
        version: packageInfo.version,
        commit,
        dirty,
        environment: {
            browser: `Chromium ${browser.version()}`,
            node: process.version,
            platform: platform(),
            architecture: arch(),
            logicalCpus: cpus().length,
            cpu: cpus()[0]?.model,
            memoryBytes: totalmem(),
            viewport: '1440x900',
            reducedMotion: true,
            serviceWorkers: 'blocked',
            seed,
            sampleCount
        },
        assets,
        loading,
        collection
    };

    await writeFile(`${directory}/baseline.json`, JSON.stringify(report, null, 4));

    console.log('\nPERFORMANCE BASELINE');
    console.log(`Commit: ${commit.slice(0, 7)}`);
    console.log(`Dirty: ${dirty ? 'Yes' : 'No'}`);

    console.log('\nProduction assets (KiB)');

    console.table(
        Object.entries(assets.totals).map(([type, total]) => ({
            type,
            files: total.files,
            raw: round(total.bytes / 1024),
            gzip: round(total.gzipBytes / 1024),
            brotli: round(total.brotliBytes / 1024)
        }))
    );

    console.log('\nCold browser loading');

    console.table(
        Object.entries(loading.summary).map(([metric, values]) => ({
            metric,
            min: values?.min,
            median: values?.median,
            max: values?.max
        }))
    );

    console.log('\nCollection performance');

    console.table(
        collection.map(result => ({
            cards: result.collectionSize,
            generateMs: result.generationMs.median,
            generateMaxMs: result.generationMs.max,
            rerollMs: result.rerollMs.median,
            rerollMaxMs: result.rerollMs.max,
            elements: result.domElements,
            heapMiB: result.heapBytes === null ? null : round(result.heapBytes / 1048576)
        }))
    );

    console.log(`Report: ${directory}/baseline.json`);
} finally {
    try {
        await browser?.close();
    } finally {
        server.kill();
    }
}
