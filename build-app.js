// ============================================================
//  build-app.js — builds the standalone Windows app folder.
//  ------------------------------------------------------------
//  This does NOT use electron-builder, so it needs no code-signing
//  tools, no Administrator rights, and no Windows Developer Mode.
//  It copies the Electron runtime and packs the game into it.
//
//  Output:  dist/win-unpacked/Asteroids Remastered.exe
// ============================================================

const path = require('path');
const fs = require('fs');
const os = require('os');
const asar = require('@electron/asar');

const ROOT = __dirname;
const electronDist = path.join(ROOT, 'node_modules', 'electron', 'dist');
const outDir = path.join(ROOT, 'dist', 'win-unpacked');
const EXE_NAME = 'Asteroids Remastered.exe';

async function main() {
    if (!fs.existsSync(path.join(electronDist, 'electron.exe'))) {
        console.error('\nElectron runtime not found. Run "npm install" first.\n');
        process.exit(1);
    }

    // 1. Fresh output folder
    fs.rmSync(outDir, { recursive: true, force: true });
    fs.mkdirSync(outDir, { recursive: true });

    // 2. Copy the Electron runtime (exe, dlls, locales, resources...)
    console.log('Copying Electron runtime...');
    fs.cpSync(electronDist, outDir, { recursive: true });

    // 3. Name the launcher after the game
    fs.renameSync(path.join(outDir, 'electron.exe'), path.join(outDir, EXE_NAME));

    // 4. Remove Electron's placeholder app
    const placeholder = path.join(outDir, 'resources', 'default_app.asar');
    if (fs.existsSync(placeholder)) fs.rmSync(placeholder, { force: true });

    // 5. Pack the game into resources/app.asar
    console.log('Packing game into app.asar...');
    const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'astapp-'));
    for (const f of ['main.js', 'preload.js', 'package.json']) {
        fs.copyFileSync(path.join(ROOT, f), path.join(stage, f));
    }
    fs.cpSync(path.join(ROOT, 'game'), path.join(stage, 'game'), { recursive: true });
    await asar.createPackage(stage, path.join(outDir, 'resources', 'app.asar'));
    fs.rmSync(stage, { recursive: true, force: true });

    console.log('\n============================================================');
    console.log(' DONE! Standalone app built at:');
    console.log('   ' + path.join(outDir, EXE_NAME));
    console.log('============================================================\n');
}

main().catch(err => { console.error(err); process.exit(1); });
