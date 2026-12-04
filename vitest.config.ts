import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [
        react(),
        {
            name: 'mock-pwa-register',
            resolveId(id) {
                if (id === 'virtual:pwa-register') {
                    return '\0virtual:pwa-register';
                }
            },
            load(id) {
                if (id === '\0virtual:pwa-register') {
                    return 'export function registerSW() {}';
                }
            }
        }
    ],
    test: {
        include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
        environment: 'node',
        isolate: true,
        clearMocks: true,
        restoreMocks: true,
        reporters: ['default', 'json'],
        outputFile: {
            json: './test-results/unit-results.json'
        }
    }
});
