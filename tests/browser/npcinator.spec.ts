import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('home page loads correctly', async ({ page }) => {
    await page.goto('/');

    await expect(
        page.getByRole('heading', {
            name: 'NPCinator'
        })
    ).toBeVisible();

    await expect(page.getByRole('combobox')).toHaveValue('Character');

    await expect(
        page.getByRole('button', {
            name: 'Scry',
            exact: true
        })
    ).toBeVisible();
});

test('all character types generate successfully', async ({ page }) => {
    await page.goto('/');

    for (const type of ['Character', 'Hero', 'Villain', 'Lackey', 'Sidekick']) {
        await page.getByRole('combobox').selectOption(type);

        await page
            .getByRole('button', {
                name: 'Scry',
                exact: true
            })
            .click();

        const card = page.locator('.card').first();

        await expect(card).toBeVisible();

        await expect(card.locator('.cardType')).toHaveText(type);

        await expect(card.locator('.cardName')).not.toBeEmpty();

        await expect(card).toContainText('References:');
    }

    await expect(page.locator('.card')).toHaveCount(5);
});

test('existing cards remain unchanged', async ({ page }) => {
    await page.goto('/');

    const generate = page.getByRole('button', {
        name: 'Scry',
        exact: true
    });

    const cards = page.locator('.card');

    await generate.click();

    await expect(cards).toHaveCount(1);

    const firstCard = cards.first();

    // Wait for React to populate the card.
    await expect(firstCard.locator('.cardName')).toHaveText(/\S/);

    await expect(firstCard).toContainText('They were');
    const patron = firstCard.locator('[data-field="patron"]');

    await expect(patron).toBeVisible();
    await expect(patron).toHaveText(/\S/);

    const original = await firstCard.innerText();

    await generate.click();

    await expect(cards).toHaveCount(2);

    await expect(cards.first().locator('.cardName')).toHaveText(/\S/);

    await expect(cards.nth(1)).toHaveText(original, {
        useInnerText: true
    });
});

const viewports = [
    { name: 'Narrow mobile', width: 320, height: 568 },
    { name: 'Mobile', width: 390, height: 844 },
    { name: 'Mobile landscape', width: 844, height: 390 },
    { name: 'Tablet portrait', width: 1024, height: 1366 },
    { name: 'Tablet landscape', width: 1366, height: 1024 },
    { name: 'Desktop', width: 1440, height: 900 },
    { name: 'Wide desktop', width: 1920, height: 1080 }
];

for (const viewport of viewports) {
    test(`responsive layout: ${viewport.name}`, async ({ page }) => {
        await page.setViewportSize({
            width: viewport.width,
            height: viewport.height
        });

        await page.goto('/');
        await page.evaluate(() => document.fonts.ready);

        const plaqueOverflow = await page.locator('.brand-plaque').evaluate(plaque => {
            const bounds = plaque.getBoundingClientRect();

            const elements = plaque.querySelectorAll(
                '.brand-logo, .brand-initials, .brand-suffix, .brand-tagline'
            );

            return Array.from(elements).some(element => {
                const rect = element.getBoundingClientRect();

                return (
                    rect.left < bounds.left - 1 ||
                    rect.right > bounds.right + 1 ||
                    rect.top < bounds.top - 1 ||
                    rect.bottom > bounds.bottom + 1
                );
            });
        });

        expect(plaqueOverflow, 'Brand elements must fit inside the plaque').toBe(false);

        const generate = page.getByRole('button', {
            name: 'Scry',
            exact: true
        });

        for (let i = 0; i < 5; i++) {
            await generate.click();
        }

        await expect(page.locator('.card')).toHaveCount(5);

        await expect(generate).toBeVisible();

        const footerOverlapsContent = await page.evaluate(() => {
            const footer = document.querySelector('footer');
            const cardList = document.querySelector('.cardlist');

            if (!footer || !cardList) {
                throw new Error('Required layout elements missing');
            }

            const footerBounds = footer.getBoundingClientRect();
            const cardBounds = cardList.getBoundingClientRect();

            return footerBounds.top < cardBounds.bottom - 1;
        });

        expect(footerOverlapsContent, 'Footer must not overlap NPC cards').toBe(false);

        const overflow = await page.evaluate(() => {
            return document.documentElement.scrollWidth > window.innerWidth + 1;
        });

        expect(overflow, `Horizontal overflow: ${viewport.name}`).toBe(false);
        const expectedColumns =
            viewport.width >= 1560 ? 4 : viewport.width >= 1080 ? 3 : viewport.width >= 680 ? 2 : 1;

        const actualColumns = await page.locator('.cardlist').evaluate(element => {
            return getComputedStyle(element).gridTemplateColumns.trim().split(/\s+/).length;
        });

        expect(actualColumns).toBe(expectedColumns);
    });
}
test('footer credits can be expanded and collapsed', async ({ page }) => {
    await page.goto('/');

    const details = page.locator('.footer-details');
    const summary = details.locator(':scope > summary');

    const credits = details.getByRole('heading', {
        name: 'Copyright & Attribution'
    });

    await expect(details).not.toHaveAttribute('open', '');
    await expect(credits).not.toBeVisible();

    await summary.focus();
    await page.keyboard.press('Enter');

    await expect(credits).toBeVisible();

    await page.keyboard.press('Enter');

    await expect(credits).not.toBeVisible();
    await expect(summary).toBeFocused();
});

test('accessibility audit', async ({ page }) => {
    await page.emulateMedia({
        reducedMotion: 'reduce'
    });

    await page.setViewportSize({
        width: 1440,
        height: 900
    });

    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const reports: {
        state: string;
        violations: {
            id: string;
            impact: string | null | undefined;
            description: string;
            help: string;
            helpUrl: string;
            nodes: {
                target: unknown;
                html: string;
                failureSummary?: string;
            }[];
        }[];
        incomplete: {
            id: string;
            description: string;
            nodes: {
                target: unknown;
                html: string;
                failureSummary?: string;
            }[];
        }[];
    }[] = [];

    async function audit(state: string) {
        const results = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze();

        const violations = results.violations.map(violation => ({
            id: violation.id,
            impact: violation.impact,
            description: violation.description,
            help: violation.help,
            helpUrl: violation.helpUrl,
            nodes: violation.nodes.map(node => ({
                target: node.target,
                html: node.html,
                failureSummary: node.failureSummary
            }))
        }));

        reports.push({
            state,
            violations,
            incomplete: results.incomplete.map(item => ({
                id: item.id,
                description: item.description,
                nodes: item.nodes.map(node => ({
                    target: node.target,
                    html: node.html,
                    failureSummary: node.failureSummary
                }))
            }))
        });

        console.log(
            `Accessibility: ${state} - ` +
                `${violations.length} violations, ` +
                `${results.incomplete.length} manual checks`
        );

        for (const violation of violations) {
            console.log(`${violation.id} (${violation.impact})`);

            for (const node of violation.nodes) {
                console.log(JSON.stringify(node.target));

                console.log(node.failureSummary);
            }
        }
        for (const item of results.incomplete) {
            const reasons = new Set<string>();

            for (const node of item.nodes) {
                for (const check of node.any) {
                    reasons.add(check.message);
                }
            }

            console.log(`Manual check: ${item.id} - ` + `${item.nodes.length} affected elements`);

            for (const reason of reasons) {
                console.log(`  ${reason}`);
            }
        }
    }

    await audit('Empty application');

    const scry = page.getByRole('button', {
        name: 'Scry',
        exact: true
    });

    await scry.click();
    await scry.click();
    await scry.click();

    await expect(page.locator('.card')).toHaveCount(3);

    await audit('Populated collection');

    await page.locator('.footer-details > summary').click();

    await audit('Expanded footer');
    await page.getByText('Session diagnostics', { exact: true }).click();

    await audit('Expanded session diagnostics');

    await page.getByText('Session diagnostics', { exact: true }).click();

    await page.setViewportSize({
        width: 320,
        height: 568
    });

    await audit('Narrow mobile');

    await test.info().attach('accessibility-report', {
        body: JSON.stringify(reports, null, 2),
        contentType: 'application/json'
    });
    const failures = reports.flatMap(report =>
        report.violations.map(violation => ({
            state: report.state,
            ...violation
        }))
    );

    expect(failures, 'WCAG A/AA accessibility violations').toEqual([]);
});
test.describe('Offline generation', () => {
    test.use({ serviceWorkers: 'allow' });

    test('NPC generation works offline', async ({ page, context }) => {
        await page.goto('/');

        await page.waitForFunction(
            () =>
                navigator.serviceWorker?.controller !== null &&
                !!navigator.serviceWorker?.controller
        );

        await context.setOffline(true);

        try {
            await page.reload();

            await page
                .getByRole('button', {
                    name: 'Scry',
                    exact: true
                })
                .click();

            await expect(page.locator('.card')).toHaveCount(1);

            await expect(page.locator('.cardName')).not.toBeEmpty();
        } finally {
            await context.setOffline(false);
        }
    });
});

test('individual fields can be re-rolled', async ({ page }) => {
    await page.goto('/');

    const generate = page.getByRole('button', {
        name: 'Scry',
        exact: true
    });

    await generate.click();
    await generate.click();

    const cards = page.locator('.card');

    await expect(cards).toHaveCount(2);

    const target = cards.first();
    const other = cards.nth(1);

    await expect(other.locator('.cardName')).toHaveText(/\S/);

    const otherBefore = await other.innerText();

    const fields = [
        ['firstName', 'first name'],
        ['lastName', 'surname'],
        ['genderPres', 'gender'],
        ['race', 'ancestry'],
        ['charClass', 'class'],
        ['background', 'background'],
        ['goal', 'goal'],
        ['challenge', 'challenge'],
        ['patron', 'patron']
    ];

    for (const [field, label] of fields) {
        const before: Record<string, string> = {};

        for (const [key] of fields) {
            const locator = target.locator(`[data-field="${key}"]`);

            await expect(locator).toHaveText(/\S/);

            before[key] = (await locator.textContent()) ?? '';
        }

        await target
            .getByRole('button', {
                name: `Re-roll ${label}`,
                exact: true
            })
            .click();

        for (const [key] of fields) {
            const locator = target.locator(`[data-field="${key}"]`);

            if (key === field) {
                await expect(locator).not.toHaveText(before[key]);
            } else {
                await expect(locator).toHaveText(before[key]);
            }
        }

        await expect(other).toHaveText(otherBefore, {
            useInnerText: true
        });
    }

    await expect(cards).toHaveCount(2);
});

test.describe('Offline re-roll', () => {
    test.use({ serviceWorkers: 'allow' });

    test('field re-roll works offline', async ({ page, context }) => {
        await page.goto('/');

        await page.waitForFunction(() => !!navigator.serviceWorker?.controller);

        await context.setOffline(true);

        try {
            await page.reload();

            await page
                .getByRole('button', {
                    name: 'Scry',
                    exact: true
                })
                .click();

            const card = page.locator('.card').first();

            const goal = card.locator('[data-field="goal"]');

            await expect(goal).toHaveText(/\S/);

            const original = await goal.innerText();

            await card
                .getByRole('button', {
                    name: 'Re-roll goal',
                    exact: true
                })
                .click();

            await expect(goal).not.toHaveText(original);
        } finally {
            await context.setOffline(false);
        }
    });
});
test('NPC deletion and undo preserve card order', async ({ page }) => {
    await page.goto('/');

    const generate = page.getByRole('button', {
        name: 'Scry',
        exact: true
    });

    await generate.click();
    await generate.click();
    await generate.click();

    const cards = page.locator('.card');

    await expect(cards).toHaveCount(3);

    const original = await cards.allInnerTexts();

    await cards
        .nth(1)
        .getByRole('button', {
            name: 'Delete NPC',
            exact: true
        })
        .click();

    await expect(cards).toHaveCount(2);

    await page
        .getByRole('button', {
            name: /^Revivify /
        })
        .click();

    await expect(cards).toHaveCount(3);

    expect(await cards.allInnerTexts()).toEqual(original);
});

test('NPC copy produces current plain text', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'Native clipboard permission test uses Chromium');

    await context.grantPermissions(['clipboard-read', 'clipboard-write']);

    await page.goto('/');

    await page
        .getByRole('button', {
            name: 'Scry',
            exact: true
        })
        .click();

    const card = page.locator('.card').first();

    await card
        .getByRole('button', {
            name: 'Re-roll goal',
            exact: true
        })
        .click();

    const goal = await card.locator('[data-field="goal"]').innerText();

    await card
        .getByRole('button', {
            name: 'Copy NPC',
            exact: true
        })
        .click();

    await expect(card.getByRole('status')).toHaveText('✓ Copied');

    const clipboard = await page.evaluate(() => navigator.clipboard.readText());

    expect(clipboard).toContain(goal.replace(/\s+/g, ' ').trim());

    expect(clipboard).not.toContain('Copy NPC');
    expect(clipboard).not.toContain('Delete NPC');
});

test('clipboard failure is handled gracefully', async ({ page }) => {
    await page.addInitScript(() => {
        Object.defineProperty(navigator, 'clipboard', {
            configurable: true,
            value: {
                writeText: async () => {
                    throw new Error('Permission denied');
                }
            }
        });
    });

    await page.goto('/');

    await page
        .getByRole('button', {
            name: 'Scry',
            exact: true
        })
        .click();

    const card = page.locator('.card').first();

    await card
        .getByRole('button', {
            name: 'Copy NPC',
            exact: true
        })
        .click();

    await expect(card.getByRole('status')).toContainText('Copy failed');

    await expect(card).toBeVisible();
});
test.describe('Offline card management', () => {
    test.use({ serviceWorkers: 'allow' });

    test('card management works offline', async ({ page, context, browserName }) => {
        if (browserName === 'chromium') {
            await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        }

        await page.goto('/');

        await page.waitForFunction(() => !!navigator.serviceWorker?.controller);

        await context.setOffline(true);

        try {
            await page.reload();

            await page
                .getByRole('button', {
                    name: 'Scry',
                    exact: true
                })
                .click();

            const cards = page.locator('.card');

            if (browserName === 'chromium') {
                await cards
                    .first()
                    .getByRole('button', {
                        name: 'Copy NPC',
                        exact: true
                    })
                    .click();

                await expect(cards.first().getByRole('status')).toHaveText('✓ Copied');
            }

            await cards
                .first()
                .getByRole('button', {
                    name: 'Delete NPC',
                    exact: true
                })
                .click();

            await expect(cards).toHaveCount(0);

            await page
                .getByRole('button', {
                    name: /^Revivify /
                })
                .click();

            await expect(cards).toHaveCount(1);
        } finally {
            await context.setOffline(false);
        }
    });
});
test('encounter wording follows character selection', async ({ page }) => {
    await page.goto('/');

    const prompts = [
        ['Character', 'Who is that I see yonder?'],
        ['Villain', 'What manner of darkness approaches?'],
        ['Lackey', 'Whose bidding does this one serve?'],
        ['Hero', 'Who shall rise to meet the hour?'],
        ['Sidekick', 'Who might accompany us on our travels?']
    ];

    const selector = page.getByRole('combobox', {
        name: 'Character type'
    });

    for (const [type, phrase] of prompts) {
        await selector.selectOption(type);

        await expect(page.locator('.encounter-prompt')).toHaveText(phrase);

        await expect(page.locator('.card')).toHaveCount(0);
    }
});

test('header fits narrow mobile screens', async ({ page }) => {
    await page.setViewportSize({
        width: 320,
        height: 568
    });

    await page.goto('/');

    await page.evaluate(() => document.fonts.ready);

    const selector = page.getByRole('combobox');

    const scry = page.getByRole('button', {
        name: 'Scry',
        exact: true
    });

    await expect(selector).toBeVisible();
    await expect(scry).toBeVisible();

    const selectorBox = await selector.boundingBox();
    const buttonBox = await scry.boundingBox();

    expect(selectorBox?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect(buttonBox?.height ?? 0).toBeGreaterThanOrEqual(44);

    const overflow = await page.locator('.encounter-header').evaluate(header => {
        const bounds = header.getBoundingClientRect();

        return (
            header.scrollWidth > header.clientWidth + 1 ||
            bounds.right > window.innerWidth + 1 ||
            bounds.left < 0
        );
    });

    expect(overflow).toBe(false);
});

test('generation works without custom fonts', async ({ browser, baseURL }) => {
    const context = await browser.newContext({
        baseURL,
        serviceWorkers: 'block'
    });

    try {
        const page = await context.newPage();

        await page.route('**/*.woff2', route => route.abort());

        await page.goto('/');

        await page.evaluate(() => document.fonts.ready);

        await expect(
            page.getByRole('heading', {
                name: 'NPCinator'
            })
        ).toBeVisible();

        await expect(page.locator('.brand-initials-letters')).toHaveText('NPC');

        await expect(page.locator('.brand-initials-ornament')).toHaveCount(0);

        await page
            .getByRole('button', {
                name: 'Scry',
                exact: true
            })
            .click();

        await expect(page.locator('.card')).toHaveCount(1);
    } finally {
        await context.close();
    }
});

test('scry reveal only animates newly generated characters', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');

    const scry = page.getByRole('button', {
        name: 'Scry',
        exact: true
    });

    const cards = page.locator('.card');

    await scry.click();

    await expect(cards).toHaveCount(1);

    await expect(cards.first().locator('.scry-reveal')).toHaveCount(1);

    await expect(page.locator('.scry-reveal')).toHaveCount(0);

    await scry.click();

    await expect(cards).toHaveCount(2);

    await expect(cards.first().locator('.scry-reveal')).toHaveCount(1);

    await expect(cards.nth(1).locator('.scry-reveal')).toHaveCount(0);

    await expect(page.locator('.scry-reveal')).toHaveCount(0);
});

test('Be still disables reveals and remembers the preference', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');

    const still = page.getByRole('checkbox', {
        name: 'Be still! Disable reveal animation'
    });

    await still.check();

    await page
        .getByRole('button', {
            name: 'Scry',
            exact: true
        })
        .click();

    await expect(page.locator('.card')).toHaveCount(1);

    await expect(page.locator('.scry-reveal')).toHaveCount(0);

    await page.reload();

    await expect(still).toBeChecked();

    await still.uncheck();

    await expect(still).not.toBeChecked();
});

test('scry reveal respects system reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');

    const still = page.getByRole('checkbox', {
        name: 'Be still! Disable reveal animation'
    });

    await expect(still).toBeChecked();
    await expect(still).toBeDisabled();

    await page
        .getByRole('button', {
            name: 'Scry',
            exact: true
        })
        .click();

    await expect(page.locator('.card')).toHaveCount(1);

    await expect(page.locator('.scry-reveal')).toHaveCount(0);
});

test('restoring a deleted character does not replay the reveal', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');

    await page
        .getByRole('button', {
            name: 'Scry',
            exact: true
        })
        .click();

    await page
        .getByRole('button', {
            name: 'Delete NPC',
            exact: true
        })
        .click();

    await page
        .getByRole('button', {
            name: /^Revivify /
        })
        .click();

    await expect(page.locator('.card')).toHaveCount(1);

    await expect(page.locator('.scry-reveal')).toHaveCount(0);
});
test('keyboard generation announces the new NPC', async ({ page }) => {
    await page.emulateMedia({
        reducedMotion: 'reduce'
    });

    await page.goto('/');

    const scry = page.getByRole('button', {
        name: 'Scry',
        exact: true
    });

    await scry.focus();
    await page.keyboard.press('Enter');

    const card = page.locator('.card').first();

    await expect(card).toBeVisible();
    await expect(scry).toBeFocused();

    const name = (await card.locator('.cardName').textContent())?.trim();

    await expect(card.getByRole('heading', { level: 2 })).toHaveAccessibleName(name ?? '');

    await expect(page.locator('#npc-announcement')).toHaveText(`Character generated: ${name}.`);

    await page.keyboard.press('Enter');

    await expect(page.locator('.card')).toHaveCount(2);
    await expect(scry).toBeFocused();
});

test('keyboard re-roll retains focus and announces the result', async ({ page }) => {
    await page.emulateMedia({
        reducedMotion: 'reduce'
    });

    await page.goto('/');

    await page
        .getByRole('button', {
            name: 'Scry',
            exact: true
        })
        .click();

    const card = page.locator('.card').first();

    const reroll = card.getByRole('button', {
        name: 'Re-roll goal',
        exact: true
    });

    const goal = card.locator('[data-field="goal"]');

    const original = await goal.textContent();

    await reroll.focus();
    await page.keyboard.press('Enter');

    await expect(goal).not.toHaveText(original ?? '');
    await expect(reroll).toBeFocused();

    await expect(page.locator('#npc-announcement')).toHaveText(/^Goal re-rolled: .+/);
});

test('keyboard deletion and restoration manage focus', async ({ page }) => {
    await page.emulateMedia({
        reducedMotion: 'reduce'
    });

    await page.goto('/');

    await page
        .getByRole('button', {
            name: 'Scry',
            exact: true
        })
        .click();

    const remove = page.getByRole('button', {
        name: 'Delete NPC',
        exact: true
    });

    await remove.focus();
    await page.keyboard.press('Enter');

    await expect(page.locator('.card')).toHaveCount(0);

    const undo = page.getByRole('button', {
        name: /^Revivify /
    });

    await expect(undo).toBeFocused();

    await expect(page.locator('#npc-announcement')).toContainText('deleted. Undo available.');

    await page.keyboard.press('Enter');

    const restoredCard = page.locator('.card');

    await expect(restoredCard).toHaveCount(1);

    const restoredName = await restoredCard.locator('.cardName').getAttribute('aria-label');
    const restoredDelete = restoredCard.getByRole('button', {
        name: `Delete NPC. ${restoredName} restored.`,
        exact: true
    });

    await expect(restoredDelete).toBeFocused();

    await page.getByRole('button', { name: 'Scry', exact: true }).focus();

    await expect(remove).toBeVisible();
});

test('dismissing undo returns keyboard focus to Scry', async ({ page }) => {
    await page.emulateMedia({
        reducedMotion: 'reduce'
    });

    await page.goto('/');

    const scry = page.getByRole('button', {
        name: 'Scry',
        exact: true
    });

    await scry.click();

    await page
        .getByRole('button', {
            name: 'Delete NPC',
            exact: true
        })
        .click();

    const dismiss = page.getByRole('button', {
        name: /^Dismiss recovery of /
    });

    await dismiss.focus();
    await page.keyboard.press('Enter');

    await expect(scry).toBeFocused();

    await expect(page.locator('.undo-notification')).toHaveCount(0);
});

test('Tab navigates encounter and character controls', async ({ page }) => {
    await page.emulateMedia({
        reducedMotion: 'no-preference'
    });

    await page.goto('/');

    const selector = page.getByRole('combobox', {
        name: 'Character type'
    });

    const scry = page.getByRole('button', {
        name: 'Scry',
        exact: true
    });

    const motion = page.getByRole('checkbox', {
        name: 'Be still! Disable reveal animation'
    });

    await expect(scry).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(selector).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(scry).toBeFocused();

    await page.keyboard.press('Enter');
    await expect(page.locator('.card')).toHaveCount(1);
    await expect(scry).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(motion).toBeFocused();

    await page.keyboard.press('Tab');

    const firstName = page.getByRole('button', {
        name: 'Re-roll first name',
        exact: true
    });

    console.info('Focused element:', await page.evaluate(() => document.activeElement?.outerHTML));
    await expect(firstName).toBeFocused();

    await page.keyboard.press('Tab');

    await expect(
        page.getByRole('button', {
            name: 'Re-roll surname',
            exact: true
        })
    ).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(firstName).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(motion).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(scry).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(selector).toBeFocused();
});
test('tapping Scry enables repeated keyboard generation', async ({ browser }) => {
    const context = await browser.newContext({
        hasTouch: true,
        reducedMotion: 'reduce'
    });

    try {
        const page = await context.newPage();

        await page.goto('/');

        const scry = page.getByRole('button', {
            name: 'Scry',
            exact: true
        });

        await scry.tap();

        await expect(page.locator('.card')).toHaveCount(1);
        await expect(scry).toBeFocused();

        await page.keyboard.press('Enter');

        await expect(page.locator('.card')).toHaveCount(2);
        await expect(scry).toBeFocused();

        await page.keyboard.press('Enter');

        await expect(page.locator('.card')).toHaveCount(3);
        await expect(scry).toBeFocused();
    } finally {
        await context.close();
    }
});

for (const width of [320, 390, 1024, 1440]) {
    test(`enlarged text fits at ${width}px`, async ({ page }) => {
        await page.emulateMedia({
            reducedMotion: 'reduce'
        });

        await page.setViewportSize({
            width,
            height: 900
        });

        await page.goto('/');

        const originalSize = await page
            .locator('.cardlist')
            .evaluate(element => parseFloat(getComputedStyle(element).fontSize));

        await page.evaluate(() => {
            const root = document.documentElement;

            const size = parseFloat(getComputedStyle(root).fontSize);

            root.style.fontSize = `${size * 2}px`;
        });

        await page.evaluate(() => document.fonts.ready);

        const enlargedSize = await page
            .locator('.cardlist')
            .evaluate(element => parseFloat(getComputedStyle(element).fontSize));

        expect(enlargedSize).toBeCloseTo(originalSize * 2);

        const scry = page.getByRole('button', {
            name: 'Scry',
            exact: true
        });

        for (let index = 0; index < 3; index++) {
            await scry.click();
        }

        await expect(page.locator('.card')).toHaveCount(3);

        const card = page.locator('.card').first();

        await card
            .getByRole('button', {
                name: 'Re-roll goal',
                exact: true
            })
            .click();

        await page.locator('.footer-details > summary').click();
        await page.getByText('Session diagnostics', { exact: true }).click();

        const overflow = await page.evaluate(() => {
            const root = document.documentElement;

            const selectors = [
                '.encounter-header',
                '.brand-plaque',
                '.encounter-controls',
                '.card',
                '.field-ending',
                'footer'
            ];

            return {
                page: root.scrollWidth > root.clientWidth + 1,
                elements: selectors.flatMap(selector =>
                    Array.from(document.querySelectorAll<HTMLElement>(selector))
                        .filter(element => {
                            const tolerance = selector === '.field-ending' ? 2 : 1;

                            return element.scrollWidth > element.clientWidth + tolerance;
                        })
                        .map(element => ({
                            selector,
                            width: element.clientWidth,
                            content: element.scrollWidth
                        }))
                )
            };
        });

        expect(overflow.page, 'Page must not overflow').toBe(false);

        expect(overflow.elements, 'Individual elements must not overflow').toEqual([]);

        await card
            .getByRole('button', {
                name: 'Delete NPC',
                exact: true
            })
            .click();

        const undo = page.getByRole('button', {
            name: /^Revivify /
        });

        await expect(undo).toBeVisible();

        await undo.click();

        await expect(page.locator('.card')).toHaveCount(3);
    });
}
test('long character words wrap without overflow', async ({ page }) => {
    await page.emulateMedia({
        reducedMotion: 'reduce'
    });

    await page.setViewportSize({
        width: 320,
        height: 568
    });

    await page.goto('/');

    await page
        .getByRole('button', {
            name: 'Scry',
            exact: true
        })
        .click();

    const field = page.locator('[data-field="firstName"] .field-ending');

    await field.evaluate(element => {
        const textNode = Array.from(element.childNodes).find(
            node => node.nodeType === Node.TEXT_NODE
        );

        if (!textNode) {
            throw new Error('Expected character name text');
        }

        textNode.textContent = 'Thalassandriavexorian'.repeat(5);
    });

    await page.evaluate(() => {
        document.documentElement.style.fontSize = '200%';
    });

    await page.evaluate(() => document.fonts.ready);

    const overflow = await field.evaluate(element => ({
        field: element.scrollWidth > element.clientWidth + 1,
        page: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
    }));

    expect(overflow).toEqual({
        field: false,
        page: false
    });

    await expect(
        page.getByRole('button', {
            name: 'Re-roll first name',
            exact: true
        })
    ).toBeVisible();
});
test('interactive controls meet touch target sizes', async ({ browser, baseURL }) => {
    const context = await browser.newContext({
        baseURL,
        hasTouch: true,
        viewport: {
            width: 390,
            height: 844
        },
        reducedMotion: 'no-preference'
    });

    try {
        const page = await context.newPage();

        await page.goto('/');

        await page
            .getByRole('button', {
                name: 'Scry',
                exact: true
            })
            .tap();

        await expect(page.locator('.card')).toHaveCount(1);

        async function checkTargets(selector: string, minimum: number) {
            const targets = page.locator(selector);

            expect(await targets.count()).toBeGreaterThan(0);

            for (const target of await targets.all()) {
                const bounds = await target.boundingBox();

                expect(bounds, selector).not.toBeNull();

                // Allow negligible floating-point differences
                // in browser geometry calculations.

                const tolerance = 0.01;

                expect(bounds?.width ?? 0, `${selector} width`).toBeGreaterThanOrEqual(
                    minimum - tolerance
                );

                expect(bounds?.height ?? 0, `${selector} height`).toBeGreaterThanOrEqual(
                    minimum - tolerance
                );
            }
        }

        await checkTargets('.encounter-select', 44);
        await checkTargets('.scry-button', 44);
        await checkTargets('.motion-preference', 44);
        await checkTargets('.card-action', 44);
        await checkTargets('.footer-details > summary', 44);

        const coarsePointer = await page.evaluate(
            () => matchMedia('(any-pointer: coarse)').matches
        );

        await checkTargets('.reroll-button', coarsePointer ? 36 : 28);

        await page
            .getByRole('button', {
                name: 'Delete NPC',
                exact: true
            })
            .tap();

        await checkTargets('.undo-notification button', 44);
    } finally {
        await context.close();
    }
});
test('Undo remains available without a time limit', async ({ page }) => {
    await page.clock.install();

    await page.emulateMedia({
        reducedMotion: 'reduce'
    });

    await page.goto('/');

    const scry = page.getByRole('button', {
        name: 'Scry',
        exact: true
    });

    await scry.click();

    await page
        .getByRole('button', {
            name: 'Delete NPC',
            exact: true
        })
        .click();

    const undo = page.getByRole('button', {
        name: /^Revivify /
    });

    await expect(undo).toBeVisible();
    await expect(undo).toHaveAccessibleName(/^Revivify .+ — undo deletion of .+/);
    await page.clock.fastForward(60000);

    await expect(undo).toBeVisible();

    await scry.click();

    await expect(undo).toBeVisible();
    await expect(page.locator('.card')).toHaveCount(1);

    await undo.click();

    await expect(page.locator('.card')).toHaveCount(2);
    await expect(page.locator('.undo-notification')).toHaveCount(0);
});
test('interrupted reveals do not replay when motion returns', async ({ page }) => {
    await page.emulateMedia({
        reducedMotion: 'no-preference'
    });

    await page.goto('/');

    await page.addStyleTag({
        content: '.scry-reveal { animation-play-state: paused; }'
    });

    const scry = page.getByRole('button', {
        name: 'Scry',
        exact: true
    });

    await scry.click();

    await expect(page.locator('.scry-reveal')).toHaveCount(1);

    await page.emulateMedia({
        reducedMotion: 'reduce'
    });

    await expect(page.locator('.scry-reveal')).toHaveCount(0);

    await page.emulateMedia({
        reducedMotion: 'no-preference'
    });

    await expect(page.locator('.scry-reveal')).toHaveCount(0);

    await scry.click();

    await expect(page.locator('.card')).toHaveCount(2);

    await expect(page.locator('.card').first().locator('.scry-reveal')).toHaveCount(1);

    await expect(page.locator('.card').nth(1).locator('.scry-reveal')).toHaveCount(0);
});
for (const width of [390, 1024, 1440]) {
    test(`Scry remains stationary during recovery at ${width}px`, async ({ page }) => {
        await page.setViewportSize({
            width,
            height: 900
        });

        await page.emulateMedia({
            reducedMotion: 'reduce'
        });

        await page.goto('/');

        await expect(page.locator('.brand-initials-ready')).toBeVisible();

        await page.evaluate(() => document.fonts.ready);

        const scry = page.getByRole('button', {
            name: 'Scry',
            exact: true
        });

        const measureScry = () =>
            scry.evaluate(element => {
                const rect = element.getBoundingClientRect();

                return {
                    x: rect.x + window.scrollX,
                    y: rect.y + window.scrollY,
                    width: rect.width,
                    height: rect.height
                };
            });

        await scry.click();

        const before = await measureScry();

        await page
            .getByRole('button', {
                name: 'Delete NPC',
                exact: true
            })
            .click();

        const revivify = page.getByRole('button', {
            name: /^Revivify /
        });

        await expect(revivify).toBeVisible();
        await expect(revivify).toBeFocused();

        const after = await measureScry();

        expect(after.x).toBeCloseTo(before.x, 0);
        expect(after.y).toBeCloseTo(before.y, 0);
        expect(after.width).toBeCloseTo(before.width, 0);
        expect(after.height).toBeCloseTo(before.height, 0);

        await revivify.click();

        await expect(page.locator('.card')).toHaveCount(1);

        const restored = await measureScry();

        expect(restored.x).toBeCloseTo(before.x, 0);
        expect(restored.y).toBeCloseTo(before.y, 0);
        expect(restored.width).toBeCloseTo(before.width, 0);
        expect(restored.height).toBeCloseTo(before.height, 0);
    });
}
test('refresh preserves the collection and character type', async ({ page }) => {
    await page.emulateMedia({
        reducedMotion: 'reduce'
    });

    await page.goto('/');

    const selector = page.getByRole('combobox', {
        name: 'Character type'
    });

    const scry = page.getByRole('button', {
        name: 'Scry',
        exact: true
    });

    await selector.selectOption('Villain');

    await scry.click();
    await scry.click();

    const cards = page.locator('.card');

    await expect(cards).toHaveCount(2);

    await cards
        .first()
        .getByRole('button', {
            name: 'Re-roll goal',
            exact: true
        })
        .click();

    const before = await cards.allTextContents();

    await page.reload();

    await expect(selector).toHaveValue('Villain');
    await expect(cards).toHaveCount(2);

    expect(await cards.allTextContents()).toEqual(before);

    await scry.click();

    await expect(cards).toHaveCount(3);

    const ids = await cards.evaluateAll(elements =>
        elements.map(element => element.getAttribute('aria-labelledby'))
    );

    expect(new Set(ids).size).toBe(3);
});

test('refresh preserves the NPC awaiting Revivify', async ({ page }) => {
    await page.emulateMedia({
        reducedMotion: 'reduce'
    });

    await page.goto('/');

    await page
        .getByRole('button', {
            name: 'Scry',
            exact: true
        })
        .click();

    const cards = page.locator('.card');

    await expect(cards).toHaveCount(1);

    const before = await cards.first().textContent();

    await page
        .getByRole('button', {
            name: 'Delete NPC',
            exact: true
        })
        .click();

    const revivify = page.getByRole('button', {
        name: /^Revivify /
    });

    await expect(revivify).toBeVisible();

    const recoveryLabel = await revivify.getAttribute('aria-label');

    await page.reload();

    await expect(cards).toHaveCount(0);
    await expect(revivify).toBeVisible();

    await expect(revivify).toHaveAttribute('aria-label', recoveryLabel!);

    await revivify.click();

    await expect(cards).toHaveCount(1);

    expect(await cards.first().textContent()).toBe(before);
});

test('restored cards do not replay the Scry animation', async ({ page }) => {
    await page.emulateMedia({
        reducedMotion: 'no-preference'
    });

    await page.goto('/');

    const scry = page.getByRole('button', {
        name: 'Scry',
        exact: true
    });

    await scry.click();

    await expect(page.locator('.card')).toHaveCount(1);

    await page.reload();

    await expect(page.locator('.card')).toHaveCount(1);
    await expect(page.locator('.scry-reveal')).toHaveCount(0);

    await scry.click();

    await expect(page.locator('.card')).toHaveCount(2);

    await expect(page.locator('.card').first().locator('.scry-reveal')).toHaveCount(1);

    await expect(page.locator('.card').nth(1).locator('.scry-reveal')).toHaveCount(0);
});
