import { describe, expect, it } from "vitest";
import {
  fromAnankeEvolutionState,
  toAnankeEvolutionState,
  type WorldEvolutionInput,
} from "../src/world-evolution-backend/host-schema.js";

function makeHostInput(): WorldEvolutionInput {
  return {
    worldSeed: 42,
    tick: 1,
    entities: [
      {
        kind: "polity",
        id: "p.alpha",
        name: "Alpha Republic",
        population: 10_000,
        militaryStrength_Q: 2_500,
      },
      {
        kind: "polity",
        id: "p.beta",
        name: "Beta League",
        population: 8_000,
      },
    ],
    relationships: [],
  };
}

describe("host snapshot militaryStrength_Q round trip (regression #224)", () => {
  it("keeps a non-zero militaryStrength_Q across export -> import -> export with seed 42", () => {
    const { snapshot: snap1, context } = toAnankeEvolutionState(makeHostInput());
    const alpha1 = snap1.polities.find((p) => p.id === "p.alpha");
    expect(alpha1?.militaryStrength_Q).toBe(2_500);

    const back = fromAnankeEvolutionState(snap1, context);
    const alphaHost = back.entities.find((e) => e.kind === "polity" && e.id === "p.alpha");
    expect(alphaHost && alphaHost.kind === "polity" ? alphaHost.militaryStrength_Q : undefined).toBe(2_500);

    const { snapshot: snap2 } = toAnankeEvolutionState(back);
    const alpha2 = snap2.polities.find((p) => p.id === "p.alpha");
    expect(alpha2?.militaryStrength_Q).toBe(2_500);

    // determinism: a second round trip yields an identical snapshot
    const { snapshot: snap3 } = toAnankeEvolutionState(fromAnankeEvolutionState(snap2, context));
    expect(JSON.stringify(snap3)).toBe(JSON.stringify(snap2));
  });

  it("defaults to 0 when the host provides no militaryStrength_Q", () => {
    const { snapshot } = toAnankeEvolutionState(makeHostInput());
    const beta = snapshot.polities.find((p) => p.id === "p.beta");
    expect(beta?.militaryStrength_Q).toBe(0);
  });
});
