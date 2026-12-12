---
name: rosvo-draum
description: 'Rosvokaupunki: use Draum for isolated gameplay experiments, deterministic
  physics tests or a separately requested new game.'
---

Keep the live index.html game intact. Define the player action, art direction, expected state and acceptance test first. From Rosvokaupunki use .\tools\draum.cmd init experiments/<slug> only in a fresh directory. Never initialize over the project. Read .\tools\draum.cmd skill --ref scripts and --ref playtests when needed. Use the local --help for exact command syntax.
Build a small scene and script. Run check experiments/<slug>, then run experiments/<slug> --seconds 2 --hold right and see experiments/<slug> --at 0,1. Adapt inputs to the scene and inspect the resulting images and state. Add a repeatable playtest. Document results. Port useful behavior or GLBs to the existing game explicitly and retest there. Draum does not run the original index.html. Do not migrate engines without a direct request.
The live code is in src/. Make integration changes there, then run .\factory.cmd all. Never edit generated index.html. Use current AGENTS.md and rosvo-qa.
