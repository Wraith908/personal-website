import { test, expect } from '@playwright/test';
import type { Page, APIRequestContext } from '@playwright/test';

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

async function expectBuild(page: Page, version: 'a' | 'b') {
    try {
        await expect(page.locator('.build-info')).toContainText(`Build pwa000${version}`, {
            timeout: 30000
        });
    } catch (error) {
        console.info(
            'Build transition failed:',
            await page.evaluate(async () => {
                const registration = await navigator.serviceWorker.getRegistration();

                return {
                    build: document.querySelector('.build-info')?.textContent,
                    online: navigator.onLine,
                    controller: navigator.serviceWorker.controller?.state,
                    active: registration?.active?.state,
                    waiting: registration?.waiting?.state,
                    installing: registration?.installing?.state,
                    notification: document.querySelector('.update-notification')?.textContent,
                    footerStatus: document.querySelector('.footer-information [role="status"]')
                        ?.textContent,
                    caches: await caches.keys()
                };
            })
        );

        throw error;
    }
}

async function openInitialVersion(page: Page) {
    await page.goto('/');

    await expectBuild(page, 'a');

    await page.waitForFunction(() => !!navigator.serviceWorker?.controller);

    await page
        .getByText('About & Credits', {
            exact: true
        })
        .click();

    await expect(
        page.getByRole('button', {
            name: 'Check for updates',
            exact: true
        })
    ).toBeEnabled();

    await page
        .getByText('About & Credits', {
            exact: true
        })
        .click();
}

async function deployVersionB(request: APIRequestContext) {
    const response = await request.post('/__pwa-test/version?value=b');

    expect(response.ok()).toBe(true);

    expect(await response.json()).toEqual({
        version: 'b'
    });
}

async function checkForUpdate(page: Page) {
    const details = page.locator('.footer-details');

    if (!((await details.getAttribute('open')) !== null)) {
        await page
            .getByText('About & Credits', {
                exact: true
            })
            .click();
    }

    const check = page.getByRole('button', {
        name: 'Check for updates',
        exact: true
    });

    await expect(check).toBeEnabled();

    await check.click();
}

function updateButton(page: Page) {
    return page.getByRole('button', {
        name: 'Update available',
        exact: true
    });
}

async function generateNPC(page: Page) {
    await page
        .getByRole('button', {
            name: 'Scry',
            exact: true
        })
        .click();
}

async function collectionSnapshot(page: Page) {
    const snapshot = await page.evaluate(() => sessionStorage.getItem('npcinator.collection'));

    expect(snapshot).not.toBeNull();

    return snapshot;
}

async function expectNoPendingUpdate(page: Page) {
    await expect(page.locator('.update-notification')).toHaveCount(0);

    await page.waitForFunction(async () => {
        const registration = await navigator.serviceWorker.getRegistration();

        return (
            !!navigator.serviceWorker.controller &&
            !!registration &&
            !registration.waiting &&
            !registration.installing
        );
    });
}
test('empty session requires manual update activation', async ({ page, request }) => {
    await openInitialVersion(page);

    await expect(page.locator('.card')).toHaveCount(0);

    const before = await collectionSnapshot(page);

    await deployVersionB(request);

    await checkForUpdate(page);

    await expect(updateButton(page)).toBeEnabled({
        timeout: 30000
    });

    await expectBuild(page, 'a');

    await expect(page.locator('.card')).toHaveCount(0);

    expect(await collectionSnapshot(page)).toBe(before);

    await updateButton(page).click();

    await expectBuild(page, 'b');

    await expect(page.locator('.card')).toHaveCount(0);

    expect(await collectionSnapshot(page)).toBe(before);

    await expectNoPendingUpdate(page);
});

test('populated collection defers automatic activation', async ({ page, request }) => {
    await openInitialVersion(page);

    await generateNPC(page);
    await generateNPC(page);

    await expect(page.locator('.card')).toHaveCount(2);

    const before = await collectionSnapshot(page);

    await deployVersionB(request);

    await checkForUpdate(page);

    await expect(updateButton(page)).toBeEnabled({
        timeout: 30000
    });

    await expectBuild(page, 'a');

    await page.waitForFunction(async () => {
        const registration = await navigator.serviceWorker.getRegistration();

        return !!registration?.waiting;
    });

    await expect(page.locator('.card')).toHaveCount(2);

    expect(await collectionSnapshot(page)).toBe(before);

    await generateNPC(page);

    await expect(page.locator('.card')).toHaveCount(3);

    await expectBuild(page, 'a');

    await expect(updateButton(page)).toBeEnabled();
});
test('manual activation preserves the complete collection', async ({ page, request }) => {
    await openInitialVersion(page);

    const selector = page.getByRole('combobox', {
        name: 'Character type'
    });

    await selector.selectOption('Villain');

    await generateNPC(page);
    await generateNPC(page);

    await selector.selectOption('Hero');

    await generateNPC(page);

    const cards = page.locator('.card');

    await expect(cards).toHaveCount(3);

    const before = await collectionSnapshot(page);

    const namesBefore = await page.locator('.cardName').allTextContents();

    await deployVersionB(request);

    await checkForUpdate(page);

    await expect(updateButton(page)).toBeEnabled({
        timeout: 30000
    });

    await expectBuild(page, 'a');

    await updateButton(page).click();

    await expectBuild(page, 'b');

    await expect(cards).toHaveCount(3);

    await expect(selector).toHaveValue('Hero');

    expect(await collectionSnapshot(page)).toBe(before);

    expect(await page.locator('.cardName').allTextContents()).toEqual(namesBefore);

    await expectNoPendingUpdate(page);

    await generateNPC(page);

    await expect(cards).toHaveCount(4);

    const ids = await cards.evaluateAll(elements =>
        elements.map(element => element.getAttribute('aria-labelledby'))
    );

    expect(ids.every(Boolean)).toBe(true);

    expect(new Set(ids).size).toBe(4);
});

test('application update preserves an NPC awaiting Revivify', async ({ page, request }) => {
    await openInitialVersion(page);

    await generateNPC(page);

    const cards = page.locator('.card');

    await expect(cards).toHaveCount(1);

    const originalName = await page.locator('.cardName').textContent();

    await page
        .getByRole('button', {
            name: 'Delete NPC',
            exact: true
        })
        .click();

    await expect(cards).toHaveCount(0);

    const revivify = page.getByRole('button', {
        name: /^Revivify /
    });

    await expect(revivify).toBeVisible();

    const before = await collectionSnapshot(page);

    await deployVersionB(request);

    await checkForUpdate(page);

    await expect(updateButton(page)).toBeEnabled({
        timeout: 30000
    });

    await expectBuild(page, 'a');

    await updateButton(page).click();

    await expectBuild(page, 'b');

    await expect(cards).toHaveCount(0);

    await expect(revivify).toBeVisible();

    expect(await collectionSnapshot(page)).toBe(before);

    await revivify.click();

    await expect(cards).toHaveCount(1);

    expect(await page.locator('.cardName').textContent()).toBe(originalName);

    await expect(revivify).toHaveCount(0);

    await expectNoPendingUpdate(page);
});

test('completed activation remains stable after reload', async ({ page, request }) => {
    await openInitialVersion(page);

    await generateNPC(page);

    await expect(page.locator('.card')).toHaveCount(1);

    const before = await collectionSnapshot(page);

    let navigations = 0;

    page.on('framenavigated', frame => {
        if (frame === page.mainFrame()) {
            navigations++;
        }
    });

    await deployVersionB(request);

    await checkForUpdate(page);

    await expect(updateButton(page)).toBeEnabled({
        timeout: 30000
    });

    await updateButton(page).click();

    await expectBuild(page, 'b');

    await expectNoPendingUpdate(page);

    expect(navigations).toBe(1);

    await page.reload();

    await expectBuild(page, 'b');

    await expectNoPendingUpdate(page);

    await expect(page.locator('.card')).toHaveCount(1);

    expect(await collectionSnapshot(page)).toBe(before);

    await checkForUpdate(page);

    await expect(page.locator('.footer-information')).toContainText('No new update was found.', {
        timeout: 15000
    });

    await expectNoPendingUpdate(page);

    await expectBuild(page, 'b');

    expect(navigations).toBe(2);
});

test('diagnostic history survives an application upgrade', async ({ page, request }) => {
    await openInitialVersion(page);

    await generateNPC(page);
    await generateNPC(page);
    await generateNPC(page);

    await expect(page.locator('.card')).toHaveCount(3);

    const before = await collectionSnapshot(page);

    await deployVersionB(request);

    await checkForUpdate(page);

    await expect(updateButton(page)).toBeEnabled({
        timeout: 30000
    });

    await expectBuild(page, 'a');

    await updateButton(page).click();

    await expectBuild(page, 'b');

    await expectNoPendingUpdate(page);

    await expect(page.locator('.card')).toHaveCount(3);

    expect(await collectionSnapshot(page)).toBe(before);

    await page
        .getByText('About & Credits', {
            exact: true
        })
        .click();

    await page
        .getByText('Session diagnostics', {
            exact: true
        })
        .click();

    const report = page.getByRole('textbox', {
        name: 'Diagnostic history'
    });

    await expect(report).toBeVisible();

    await expect(report).toHaveValue(/pwa000a.*activation-requested/);

    await expect(report).toHaveValue(/pwa000a.*activation-message-sent/);

    await expect(report).toHaveValue(/pwa000a.*controller-change.*applying=true/);

    await expect(report).toHaveValue(/pwa000a.*reload-requested/);

    await expect(report).toHaveValue(/pwa000b.*page-start/);

    await expect(report).toHaveValue(/pwa000b.*collection-restoration.*status=restored.*cards=3/);

    await expect(report).toHaveValue(/pwa000b.*collection-save.*success=true.*cards=3/);
});
