# Relay Frontier — personal expansion

Original extension to Bitburner 3.1.0, independent fictional game simulation. Base commit 4fc57dde1000aa85c32ac1aa4b2112f9272443aa. Keep the installed release, base-game saves, and base-game currency unchanged. The base project licence is Apache 2.0 with Commons Clause; retain it and upstream attribution. No sale, no copied Hackerz Online content, no Android exploit code. No real networking, external scanning, or real agents. Campaign progress is currently separate browser-local storage, not Bitburner's export format.

## Implemented prototype
- Relay Frontier sidebar page, six linked sectors, 24 encounter instances from four original puzzle patterns.
- Credits, reputation, integrity, repair, hardware upgrades, virtual agent training, deterministic territory contests, local campaign progress, confirmed independent reset.
- Five engine smoke tests; run `node --test src/PersonalExpansion/engine.test.mjs` (Node 24).
- The desktop UI and package still require Windows verification.

## Roadmap (not implemented)
1. Replace repeated challenge patterns with 100+ original missions, original narrative arcs and multiple resolutions. Expand linked sectors to a graphical map with resource tradeoffs.
2. Expand hardware to 50+ components and software inventory to 20+ abstract tools; add compute, thermal and bandwidth allocation.
3. Mobile security learning labs with synthetic evidence, fictional devices, verification and defensive exercises. No platform-specific exploit code.
4. Ten skill paths, agent specializations, simulated rival factions, NPC alliances, turn-based tactical matches and territorial economy.
5. Original art and distinct visual design; offline progression, difficulty balance, export/import of separate expansion data and regression tests against existing game.
6. Evaluate a Rust simulation core only after profiling; preserve TypeScript UI and vanilla saves. Optional private LAN multiplayer is a later architecture decision.
7. Separate Windows package and shortcut on G:, no Steam dependency for the expansion. Keep existing installation unchanged.

Sources consulted for broad genre concepts: InjuredAndroid (Apache 2.0), AndroGoat README, OWASP MASTG Hacking Playground, Hackerz Online public website. No third-party code or artwork incorporated.
