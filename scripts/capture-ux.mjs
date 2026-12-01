import { chromium } from '@playwright/test';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { spawn, execFileSync } from 'node:child_process';

const label = process.argv[2] ?? 'current';
const full = process.argv.includes('--full');

if (!/^[a-zA-Z0-9-]+$/.test(label)) {
    throw new Error('Invalid screenshot label');
}

const directory = `ux-captures/${label}`;
const url = 'http://127.0.0.1:4180';

const allViewports = [
    { name: 'mobile-portrait', width: 390, height: 844 },
    { name: 'mobile-landscape', width: 844, height: 390 },
    { name: 'tablet-portrait', width: 1024, height: 1366 },
    { name: 'tablet-landscape', width: 1366, height: 1024 },
    { name: 'desktop', width: 1440, height: 900 }
];

const viewports = full
    ? allViewports
    : allViewports.filter(viewport =>
          ['mobile-portrait', 'tablet-landscape', 'desktop'].includes(viewport.name)
      );

const packageInfo = JSON.parse(await readFile('package.json', 'utf8'));

const commit = execFileSync('git', ['rev-parse', 'HEAD'], {
    encoding: 'utf8'
}).trim();

const dirty = Boolean(
    execFileSync('git', ['status', '--porcelain'], {
        encoding: 'utf8'
    }).trim()
);

await mkdir(directory, { recursive: true });

const server = spawn(
    'node',
    [
        'node_modules/vite/bin/vite.js',
        'preview',
        '--host',
        '127.0.0.1',
        '--port',
        '4180',
        '--strictPort'
    ],
    { stdio: 'inherit' }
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

    const results = [];
    let screenshots = 0;

    for (const viewport of viewports) {
        const context = await browser.newContext({
            viewport: {
                width: viewport.width,
                height: viewport.height
            },
            serviceWorkers: 'block',
            reducedMotion: 'reduce',
            deviceScaleFactor: 1
        });

        try {
            const page = await context.newPage();

            await page.addInitScript(() => {
                let seed = 604;

                Math.random = () => {
                    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;

                    return seed / 4294967296;
                };
            });

            await page.goto(url);

            await page.locator('.brand-initials-ready').waitFor();

            await page.evaluate(() => document.fonts.ready);

            if (full) {
                await page.screenshot({
                    path: `${directory}/${viewport.name}-empty.png`,
                    fullPage: true,
                    animations: 'disabled'
                });

                screenshots++;
            }

            const generate = page.getByRole('button', {
                name: 'Scry',
                exact: true
            });

            for (let i = 0; i < 3; i++) {
                await generate.click();
            }

            await page.locator('.card').nth(2).waitFor();

            await page.evaluate(() => document.fonts.ready);

            await page.screenshot({
                path: `${directory}/${viewport.name}-cards.png`,
                fullPage: true,
                animations: 'disabled'
            });

            screenshots++;

            const metrics = await page.evaluate(() => ({
                viewportWidth: window.innerWidth,
                documentWidth: document.documentElement.scrollWidth,
                cardCount: document.querySelectorAll('.card').length,
                headerHeight: Math.round(
                    document.querySelector('.encounter-header').getBoundingClientRect().height
                ),
                displayedBuild: document.querySelector('.build-info')?.textContent?.trim() ?? null
            }));

            results.push({
                viewport: viewport.name,
                width: viewport.width,
                height: viewport.height,
                ...metrics,
                horizontalOverflow: metrics.documentWidth > metrics.viewportWidth + 1
            });

            console.log(`Captured: ${viewport.name}`);
        } finally {
            await context.close();
        }
    }

    const report = {
        label,
        capturedAt: new Date().toISOString(),
        version: packageInfo.version,
        commit,
        dirty,
        browser: `Chromium ${browser.version()}`,
        node: process.version,
        seed: 604,
        full,
        screenshots,
        viewports: results
    };

    await writeFile(`${directory}/metrics.json`, JSON.stringify(report, null, 4));

    console.log('\nVISUAL CAPTURE COMPLETE');
    console.log(`Commit: ${commit.slice(0, 7)}`);
    console.log(`Uncommitted changes: ${dirty ? 'Yes' : 'No'}`);
    console.log(`Viewports: ${results.length} of ${viewports.length}`);
    console.log(`Screenshots: ${screenshots}`);
    console.log(`Location: ${directory}`);
} finally {
    try {
        await browser?.close();
    } finally {
        server.kill();
    }
}
