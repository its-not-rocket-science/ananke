import { expect, test } from "vitest";

import { stepWorld } from "../src/sim/kernel";
import type { CommandMap } from "../src/sim/commands";
import { q, SCALE } from "../src/units";
import { TUNING } from "../src/sim/tuning";

import { mkHumanoidEntity, mkWorld } from "../src/sim/testing";


test("push/repulsion produces separating velocities for overlapping entities", () => {
  // within personal radius (~0.45m)
  const sep = Math.trunc(0.20 * SCALE.m);

  const a = mkHumanoidEntity(1, 1, 0, 0);
  const b = mkHumanoidEntity(2, 1, sep, 0);

  const world = mkWorld(999, [a, b]);
  const cmds: CommandMap = new Map(); // no movement commands
  const ctx = { tractionCoeff: q(0.9), tuning: TUNING.tactical };

  stepWorld(world, cmds, ctx);

  const A = world.entities[0]!;
  const B = world.entities[1]!;

  // They should have been pushed apart along x
  expect(A.velocity_mps.x).toBeLessThan(0);
  expect(B.velocity_mps.x).toBeGreaterThan(0);
});

test("distant cell occupants do not consume the contact limit", () => {
  function run(cellSize_m: number) {
    const bystanders = Array.from({ length: 10 }, (_, i) =>
      mkHumanoidEntity(i + 1, 1, (i % 5) * SCALE.m / 2, Math.trunc(i / 5) * SCALE.m)
    );
    const a = mkHumanoidEntity(11, 1, 3 * SCALE.m, 3 * SCALE.m);
    const b = mkHumanoidEntity(12, 1, 3 * SCALE.m + 3000, 3 * SCALE.m);
    const world = mkWorld(42, [...bystanders, a, b]);
    stepWorld(world, new Map(), { tractionCoeff: q(1), cellSize_m });
    return world.entities.map(e => e.velocity_mps.x);
  }

  const fine = run(SCALE.m);
  expect(fine[10]).toBeLessThan(0);
  expect(fine[11]).toBe(-fine[10]!);
  expect(run(4 * SCALE.m)).toEqual(fine);
  expect(run(8 * SCALE.m)).toEqual(fine);
});
