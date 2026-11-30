# Six-view node-budgeted two-phase Rubik's Cube solver

Entry for make.fun's "Build the best Rubik's Cube solver, 29 November 2026"
bounty (`rubiks-cube-solver-01-run-20261129`).

## How it works

Kociemba's two-phase algorithm (the kit's house baseline, `twophase.mjs`,
derived from cubejs 1.3.2, MIT — see `NOTICE`), run in **six views** of
each cube and kept searching for shorter solutions within a fixed node
budget instead of stopping at the first solution:

- the three choices of U/D axis (U, R or F on top — the phase-1 subgroup
  depends on the axis), implemented as whole-cube rotations in `rot.mjs`;
- each axis on the cube and on its inverse cube (solving the inverse and
  inverting the solution solves the original).

Every mapped solution is replayed on the original cube before it is kept.
The search is cut off by node count only — never by the clock — so two
runs write the same bytes. Practice-set score **707,897** (house baseline
564,967); about 8 seconds for the whole set of 10 cubes, inside the
60-second wall budget.

## Layout

- `main.ts` — the driver: reads `/input/<id>/cube.txt`, writes
  `/output/<id>/solution.txt` for every instance.
- `cube.mjs` — the kit's cubie model (Kociemba facelet order).
- `twophase.mjs` — the kit's two-phase solver (tables + search).
- `rot.mjs` — whole-cube rotations and the inverse cube, written for
  this entry.

## Licence

MIT — see `LICENSE`. The cube model and two-phase solver carry their
upstream MIT licence and copyright in `NOTICE`.
