import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';

const host = '127.0.0.1';
const port = 4182;
const directory = resolve('pwa-test-builds');

let version = 'a';

const contentTypes = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json',
    '.webmanifest': 'application/manifest+json',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.ico': 'image/x-icon',
    '.webp': 'image/webp',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
    '.txt': 'text/plain; charset=utf-8'
};

function sendJSON(response, status, value) {
    response.writeHead(status, {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store'
    });

    response.end(JSON.stringify(value));
}

async function readAsset(build, pathname) {
    const root = resolve(directory, build);
    const path = resolve(root, `.${pathname}`);

    if (!path.startsWith(root + sep)) {
        return null;
    }

    try {
        return await readFile(path);
    } catch (error) {
        if (error.code === 'ENOENT' || error.code === 'EISDIR') {
            return null;
        }

        throw error;
    }
}

const server = createServer(async (request, response) => {
    try {
        const url = new URL(request.url ?? '/', `http://${host}:${port}`);

        if (url.pathname === '/__pwa-test/version') {
            if (request.method === 'GET') {
                sendJSON(response, 200, { version });
                return;
            }

            if (request.method === 'POST') {
                const next = url.searchParams.get('value');

                if (next !== 'a' && next !== 'b') {
                    sendJSON(response, 400, {
                        error: 'Expected version a or b.'
                    });
                    return;
                }

                version = next;

                console.info(`Serving version ${version.toUpperCase()}`);

                sendJSON(response, 200, { version });
                return;
            }

            sendJSON(response, 405, {
                error: 'Method not allowed.'
            });
            return;
        }

        if (request.method !== 'GET' && request.method !== 'HEAD') {
            response.writeHead(405);
            response.end();
            return;
        }

        const pathname = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);

        let content = await readAsset(version, pathname);

        if (!content && pathname.startsWith('/assets/')) {
            const previous = version === 'a' ? 'b' : 'a';

            content = await readAsset(previous, pathname);
        }

        if (!content) {
            response.writeHead(404);
            response.end('Not found');
            return;
        }

        response.writeHead(200, {
            'Content-Type': contentTypes[extname(pathname)] ?? 'application/octet-stream',
            'Cache-Control': 'no-cache'
        });

        response.end(request.method === 'HEAD' ? undefined : content);
    } catch (error) {
        console.error(error);

        response.writeHead(500);
        response.end('Test server error');
    }
});

server.listen(port, host, () => {
    console.info(`PWA test server: http://${host}:${port}`);

    console.info('Serving version A');
});
