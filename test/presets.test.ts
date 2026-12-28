import { describe, expect, it } from "vitest";
import { STARTER_ARMOUR, STARTER_WEAPONS } from "../src/equipment.js";
import { mkBoxer, mkKnight } from "../src/presets.js";

describe("preset loadout isolation", () => {
  it("keeps armour and weapon edits local to the preview character", () => {
    const catalogue = structuredClone([STARTER_ARMOUR, STARTER_WEAPONS]);
    const party = () => [mkKnight(42, 1, 0, 0).loadout, mkBoxer(43, 1, 0, 0).loadout];
    const existing = party();
    const before = structuredClone(existing);
    const knight = mkKnight(99, 2, 0, 0);
    const boxer = mkBoxer(100, 2, 0, 0, "pro");
    const plate = knight.loadout.items.find(item => item.kind === "armour")!;
    const sword = knight.loadout.items.find(item => item.kind === "weapon")!;
    const gloves = boxer.loadout.items.find(item => item.kind === "weapon")!;

    plate.resist_J = 400;
    plate.coverageByRegion.torso = 0;
    sword.damage.bleedFactor = 0;
    gloves.damage.surfaceFrac = 0;

    expect(existing).toEqual(before);
    expect(party()).toEqual(before);
    expect([STARTER_ARMOUR, STARTER_WEAPONS]).toEqual(catalogue);
  });
});
