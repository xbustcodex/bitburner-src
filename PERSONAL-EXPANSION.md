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

Verification: local engine 9/9; shed PC engine 9/9, native Rust 1/1, WebAssembly parity 2,000 cases. Windows package/runtime verification in progress at time of this commit.

## Remaining
- More varied interactive missions and narrative, visual map links and animation, further economy and AI behavior balance.
- Real private multiplayer is not implemented; all rival/faction simulation is local and no network listener is installed. A private LAN mode would require separate server, authentication, synchronized game state and testing.
- Rust currently powers one small calculation. Additional Rust modules should be justified by profiling and tested against the TypeScript fallback.
- Desktop launch and regression verification needed after packaging; the new profile is separate and existing original saves can be manually exported/imported through Bitburner's existing UI.

Broad genre references: InjuredAndroid, AndroGoat, OWASP MASTG Hacking Playground and Hackerz Online's public feature descriptions. No third-party source or game assets incorporated.
