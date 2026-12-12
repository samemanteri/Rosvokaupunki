---
name: rosvo-feature
description: Rosvokaupunki • load for feature requests and fixes to the Finnish Three.js
  city game. Select the workflow and relevant specialist skills.
---

Start from C:\Samuel\Pelit\Rosvokaupunki. Read AGENTS.md and DESIGN.md. Use Finnish with the player. The game is assembled from src/*.js and src/shell.html. Never hand-edit index.html, legacy _check.js, minified vendor code or base64. Search for symbols and read small slices.
1. Trace the relevant input → state → physics → renderer → save. Define a player action, observable result and failure case. Check recent tasks and disk changes.
2. Run .\factory.cmd start short-slug once or .\factory.cmd backup for a resumed task. Write steps in tasks/<slug>/TASK.md. Run .\factory.cmd check and .\factory.cmd test before editing. Copy useful baseline evidence from qa/latest.
3. For art, write the intended silhouette, scale, palette and camera first. Use read_skill for rosvo-motion (physics and joints), rosvo-world (city, room, persistence), rosvo-blender (GLB meshes), rosvo-skap (parametric prop) or rosvo-draum (isolated prototype). Small logic edits need no 3D tool.
4. Implement a playable slice in src. Register new scripts in tools/build.cjs. Keep startup order and handle pause, repeated inputs, failure and cleanup. Avoid unrelated refactors.
5. Read rosvo-qa. Add an acceptance assertion, build and test. Inspect screenshots, fix and repeat. Keep evidence in tasks/<slug>/after. Report only tests actually passed and open issues.
Read PÄIVITYKSET.md for the numbered feature list. For work, player stats, J journal, save imports, map pins, lighting, arcade patrol and settings use rosvo-world, then run .\factory.cmd journal. Keep the game playable from the single local HTML. Use DOM textContent for user data. Avoid introducing extra remote assets or saving render objects in book.
For a civic venue, a shop window, a public building or a bus stop use rosvo-world. For breakable objects, the pool or the player rig use rosvo-motion. Read the corresponding section of AGENTS.md. Run .\factory.cmd civic, lights or details as appropriate and inspect the new images. A change to a shared module also warrants .\factory.cmd all.
When asked for character editing, also read rosvo-motion and src/wardrobe.js. Preserve the separate preview and explicit save or cancel.
Land, housing or stairs use rosvo-world, rosvo-motion and rosvo-qa. For the in-game smartphone read src/phone.js and src/main.js. Use the existing actions and genuine in-game balances. Test with .\factory.cmd phone.
For dialogue read src/speech.js and the key handlers in src/main.js. For minigames read src/arcade.js, src/phone.js and the PC in floorplan.js/interior.js. Use rosvo-world and rosvo-qa. The two devices share identical game rules.
