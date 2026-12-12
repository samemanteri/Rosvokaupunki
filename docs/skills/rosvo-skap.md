---
name: rosvo-skap
description: 'Rosvokaupunki: procedural Three.js game assets with Skap CLI, multiview
  renders, geometry checks and GLB export.'
---

For a repeatable prop or parametric variation define the style, dimensions, origin and triangle budget before reading examples. Use Blender for hand-edited geometry or existing rigs. Work in a new art/<slug>/ folder. Read references/skap.md via read_skill for the local asset API.
Run .\tools\skap.cmd --help in Rosvokaupunki. Write art/<slug>/<slug>.asset.js. Run check on that file, then render with --views front,right,top,iso. Inspect the reported PNG. Iterate on silhouette, normals and scale. Use export <file> --format glb. Verify output and use factory.cmd pack <key> only after adding the reviewed GLB to assets and wiring its key in the game. Keep new Three.js modules out of the r128 runtime. Run the game test.
The live code is in src/. Make integration changes there, then run .\factory.cmd all. Never edit generated index.html. Use current AGENTS.md and rosvo-qa.
