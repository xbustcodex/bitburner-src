# Relay Frontier — personal expansion

An original campaign in the Bitburner 3.1.0 fork. Base game commit 4fc57dde1000aa85c32ac1aa4b2112f9272443aa. Personal noncommercial use only: upstream Apache 2.0 with Commons Clause; retain its license and notices. All fictional simulation, no real-world targets, exploit code, third-party game artwork or copied commercial game content.

## Implemented in milestone 2
- Twelve sequential sectors, territory dashboard and 120 mission instances using ten original puzzle patterns with sector-specific data.
- Six upgrade categories with nine purchasable items each (54); 24 purchasable software tools with skill requirements; ten skill paths and 20 agent levels.
- Tactical turn-based agent contests (focus, strike, guard, recover), four role choices, automatic contests as an alternate resolution.
- Credits, reputation, faction selection (three NPC alliances plus independent), territory yields, capped offline income, integrity repairs and emergency recovery.
- Allocation, research cycles, mobile-security and defense decision exercises, hints, local JSON import/export and guarded reset.
- Separate v2 local campaign storage, migration of v1 data, original-game progress and currency untouched.
- Rust calculation kernel compiled into WebAssembly; fallback for non-Rust builds. The kernel is one arithmetic calculation, not a native rewrite of the game.
- New x64 Windows package name and separate profile directory; standalone with Steam disabled by default. G: profile supplied by launcher. The previous game package is not replaced.

## Build on Windows
From the repo root, using Node 24, Rust with wasm32-unknown-unknown target, and the existing npm dependencies:
```powershell
node --test src/PersonalExpansion/engine.test.mjs
node tools/build-frontier-kernel.mjs
node node_modules/typescript/bin/tsc --noEmit
npm.cmd run build
npm.cmd run electron-win
```
Kernel generation embeds compiled bytes in src/PersonalExpansion/kernel.generated.ts; do not commit the generated binary content. Build outputs in .app, .package and .build.

Verification on the shed PC: engine 9/9; native Rust 1/1; WebAssembly parity 2,000 cases; private arena 5/5; TypeScript check passed; production webpack compiled with three bundle-size warnings; Windows x64 package built and launched. Smoke profile confirmed Relay Frontier dashboard, Rust / WebAssembly runtime, contracts page and v2 localStorage. Normal launch without debug port confirmed. Electron npm installation reported two dependency advisories (one moderate, one high), not remediated. Package source 5f46d2bb19d5b7e6eae08777c90c70a3a6e08024; subsequent commits include separate arena and smaller-kernel build tooling.

Shed executable: `G:\\PersonalGames\\Bitburner-Extended\\.build\\bitburner-extended-win32-x64\\bitburner-extended.exe`

Executable SHA256: `88C34AAEBEFD01B89D2D670A35016379E7FE9FC95AC98A92D378F1D4B6571208`

ASAR SHA256: `9C1ADCE860A220EF5E4D943A3B36C7F982B7FFCC3BDF76378AA8D36420A9D793`

Desktop shortcuts: Bitburner Extended - Relay Frontier; Relay Frontier - Private Arena. Profile: `G:\\PersonalGames\\Bitburner-Extended-Data`.

## Remaining
- More varied interactive missions and narrative, visual map links and animation, further economy and AI behavior balance.
- Optional separate private two-player tactical arena implemented: authoritative rounds, seat tokens, one-hour room expiry and a browser interface. Default is loopback only; use an explicitly selected assigned private IPv4 address for LAN. Rooms are in-memory, no campaign sync and no Internet hosting; use only on a trusted LAN (HTTP, not TLS). No firewall or router changes. Run `node tools/frontier-arena-server.mjs` and open `http://127.0.0.1:48820`; run `node --test tools/frontier-arena-server.test.mjs` for five tests. Native in-game multiplayer UI and multiplayer campaign sync remain future work.
- Rust currently powers one small calculation. Additional Rust modules should be justified by profiling and tested against the TypeScript fallback.
- Desktop startup smoke test passed; broader base-game regression and longer playtesting are still needed. The new profile is separate and existing original saves can be manually exported/imported through Bitburner's existing UI.

Broad genre references: InjuredAndroid, AndroGoat, OWASP MASTG Hacking Playground and Hackerz Online's public feature descriptions. No third-party source or game assets incorporated.
