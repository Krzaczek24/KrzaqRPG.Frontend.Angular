import { spawn } from 'node:child_process';
import { watch } from 'node:fs';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { basename, dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const iconsDirectory = resolve(root, 'public/assets/icons');
const generatedFile = resolve(root, 'src/app/core/marker-icons.generated.ts');
const supportedExtensions = new Set(['.avif', '.gif', '.jpeg', '.jpg', '.png', '.svg', '.webp']);

async function generateMarkerIcons() {
    const files = await readdir(iconsDirectory, { withFileTypes: true });
    const icons = files
        .filter(
            (file) => file.isFile() && supportedExtensions.has(extname(file.name).toLowerCase()),
        )
        .map((file) => [
            basename(file.name, extname(file.name)),
            `/assets/icons/${encodeURIComponent(file.name)}`,
        ])
        .sort(([left], [right]) => left.localeCompare(right, 'en'));

    const names = new Set();
    for (const [name] of icons) {
        if (names.has(name)) {
            throw new Error(`Icon files must have unique names without extensions: ${name}`);
        }
        names.add(name);
    }

    const contents = [
        `export const HERO_MARKER_IMAGES: Readonly<Record<string, string>> = Object.freeze(${JSON.stringify(Object.fromEntries(icons), null, 4)});`,
        'export const HERO_MARKERS: readonly string[] = Object.freeze(Object.keys(HERO_MARKER_IMAGES));',
        '',
    ].join('\n');

    let existingContents = '';
    try {
        existingContents = await readFile(generatedFile, 'utf8');
    } catch (error) {
        if (error.code !== 'ENOENT') {
            throw error;
        }
    }

    if (existingContents !== contents) {
        await writeFile(generatedFile, contents);
    }
}

await generateMarkerIcons();

if (process.argv[2] === '--watch') {
    const angularCli = resolve(root, 'node_modules/@angular/cli/bin/ng.js');
    const angular = spawn(process.execPath, [angularCli, 'serve', ...process.argv.slice(3)], {
        cwd: root,
        stdio: 'inherit',
    });
    const iconWatcher = watch(iconsDirectory, () => {
        clearTimeout(rebuildTimeout);
        rebuildTimeout = setTimeout(() => {
            generateMarkerIcons().catch((error) => console.error(error));
        }, 100);
    });
    let rebuildTimeout;

    const shutdown = (signal) => {
        iconWatcher.close();
        angular.kill(signal);
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    angular.on('exit', (code) => {
        iconWatcher.close();
        process.exitCode = code ?? 1;
    });
}
