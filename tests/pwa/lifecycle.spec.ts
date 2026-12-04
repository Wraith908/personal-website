import { test, expect } from '@playwright/test';

test.beforeEach(async ({ request }) => {
    const response = await request.post('/__pwa-test/version?value=a');

    expect(response.ok()).toBe(true);
    expect(await response.json()).toEqual({
        version: 'a'
    });
});

test('version switching changes the service worker', async ({ request }) => {
    const initial = await request.get('/sw.js');

    expect(initial.ok()).toBe(true);

    const workerA = await initial.text();

    const deployment = await request.post('/__pwa-test/version?value=b');

    expect(deployment.ok()).toBe(true);

    expect(await deployment.json()).toEqual({
        version: 'b'
    });

    const updated = await request.get('/sw.js');

    expect(updated.ok()).toBe(true);

    const workerB = await updated.text();

    expect(workerA.length).toBeGreaterThan(0);
    expect(workerB.length).toBeGreaterThan(0);
    expect(workerB).not.toBe(workerA);
});

test('version A installs and controls the application', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('.build-info')).toContainText('Build pwa000a');

    await page.waitForFunction(() => !!navigator.serviceWorker?.controller);

    await expect(
        page.getByRole('button', {
            name: 'Scry',
            exact: true
        })
    ).toBeVisible();
});

test('version B can be installed independently', async ({ page, request }) => {
    const deployment = await request.post('/__pwa-test/version?value=b');

    expect(deployment.ok()).toBe(true);

    await page.goto('/');

    await expect(page.locator('.build-info')).toContainText('Build pwa000b');

    await page.waitForFunction(() => !!navigator.serviceWorker?.controller);

    await expect(
        page.getByRole('button', {
            name: 'Scry',
            exact: true
        })
    ).toBeVisible();
});
