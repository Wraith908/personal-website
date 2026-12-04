import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './tests/pwa',
    fullyParallel: false,
    workers: 1,
    retries: 0,
    timeout: 60000,
    globalTimeout: 300000,

    outputDir: 'pwa-test-results',

    reporter: [
        ['list'],
        [
            'html',
            {
                open: 'never',
                outputFolder: 'pwa-playwright-report'
            }
        ],
        [
            'json',
            {
                outputFile: 'pwa-test-results/results.json'
            }
        ]
    ],

    use: {
        baseURL: 'http://127.0.0.1:4182',
        serviceWorkers: 'allow',
        reducedMotion: 'reduce',
        screenshot: 'only-on-failure',
        trace: 'retain-on-failure',
        video: 'off'
    },

    projects: [
        {
            name: 'chromium',
            use: {
                ...devices['Desktop Chrome']
            }
        }
    ],

    webServer: {
        command: 'node scripts/pwa-test-server.mjs',
        url: 'http://127.0.0.1:4182/__pwa-test/version',
        reuseExistingServer: false,
        timeout: 30000
    }
});
