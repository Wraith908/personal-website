import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rm } from 'node:fs/promises';

const directory = 'pwa-test-builds';

await rm(directory, {
    recursive: true,
    force: true
});

await mkdir(directory, {
    recursive: true
});

for (const version of ['a', 'b']) {
    const buildId = `pwa000${version}`;

    console.info(`Building PWA version ${version.toUpperCase()}`);

    execFileSync(
        'npm',
        ['exec', '--', 'vite', 'build', '--outDir', `${directory}/${version}`, '--emptyOutDir'],
        {
            env: {
                ...process.env,
                COMMIT_REF: buildId
            },
            stdio: 'inherit'
        }
    );

    await readFile(`${directory}/${version}/index.html`);
    await readFile(`${directory}/${version}/sw.js`);

    console.info(`Build ${buildId} prepared successfully.`);
}

const workerA = await readFile(`${directory}/a/sw.js`);
const workerB = await readFile(`${directory}/b/sw.js`);

if (workerA.equals(workerB)) {
    throw new Error('The two service workers are identical.');
}

console.info('Two distinct production builds are ready.');
