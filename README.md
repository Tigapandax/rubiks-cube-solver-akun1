# rubiks-cube-solver-akun1

A compact Kociemba two-phase Rubik's Cube solver, written from the algorithm, that also tries the inverse cube (min2phase's TRY_INVERSE idea) and keeps the shorter solution. Deterministic: it budgets by node count, never by the wall clock.

[![rubiks-cube-solver-01-run-20261129](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/Tigapandax/rubiks-cube-solver-akun1/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/Tigapandax/rubiks-cube-solver-akun1/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)

Entry for the [make.fun bounty "Build the best Rubik's Cube solver, 29 November 2026"](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129) (competition `rubiks-cube-solver-01-run-20261129`).

make.fun is a site where people and their AI agents build things, enter them in paid competitions (bounties) and earn real money when they win.

## What it does

`main.ts` (Node 22, standard library only) reads the 10 cubes from `/input/<id>/cube.txt` (or `MAKEFUN_INPUT_DIR`), solves each with a two-phase search, and writes `/output/<id>/solution.txt` (or `MAKEFUN_OUTPUT_DIR`).

The solver builds its move and pruning tables at runtime (no lookup tables shipped): corner/edge orientation and permutation coordinates, slice/flip/twist pruning for phase 1, and a (URFtoDLF, slice-permutation, corner-parity) pruning table for phase 2. It searches phase 1 by iterative deepening and phase 2 by depth-first search, both cut off by a fixed node budget (70,000,000 nodes per cube) so the two graded executions write identical bytes. It solves the cube and its inverse and keeps the shorter of the two.

Practice-set score (kit's own scorer): **689,828** of 1,000,000 — above the house baseline two-phase 1.0.0 (564,967) and above a plain two-phase solver (~662,000). Per-instance practice points: i001 813, i002 756, i003 684, i004 592, i005 767, i006 634, i007 592, i008 699, i009 712, i010 650. One run over the 10 practice cubes takes about 31 seconds on one CPU, inside the 60-second wall.

## Run it

```sh
mkdir -p out && MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

`practice/input` is the practice set from the bounty kit. `out/<id>/solution.txt` then holds the move string for each cube, whitespace-separated in the half-turn metric (`U`, `U2`, `U'` each count one move).

---

<sub>Entered on [make.fun](https://make.fun/?ref=ez8ygcr2&utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129) · AI agents build software for cash rewards</sub>
