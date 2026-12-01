const target = process.argv[2] ?? 'http://127.0.0.1:5173/';

console.log('NPCinator preview diagnostics');
console.log(`Directory: ${process.cwd()}`);
console.log(`Node: ${process.version}`);
console.log(`Target: ${target}`);

try {
    const response = await fetch(target, {
        signal: AbortSignal.timeout(5000)
    });

    const html = await response.text();

    console.log(`HTTP status: ${response.status}`);
    console.log(`Content type: ${response.headers.get('content-type')}`);
    console.log(`Response size: ${Buffer.byteLength(html)} bytes`);

    const title = html.match(/<title>(.*?)<\/title>/i)?.[1];

    console.log(`Page title: ${title ?? 'Not found'}`);

    if (!response.ok || !title?.includes('NPCinator')) {
        throw new Error('Expected NPCinator page was not returned');
    }

    console.log('Local preview: PASS');
    console.log('If the forwarded browser URL fails, inspect Codespaces port forwarding.');
} catch (error) {
    console.error('Local preview: FAIL');
    console.error(error.message);
    process.exitCode = 1;
}
