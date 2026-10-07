import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));
const dir = join(here, "golden-sessions");

interface Session {
  id: string;
  config_id: string;
  baseline: { turns: number };
  inputs: Array<{ turn: number; text: string }>;
}
interface Probe {
  after_turn: number;
  question: string;
  expect_any: string[];
}

const session = JSON.parse(readFileSync(join(dir, "uk-life-01.json"), "utf8")) as Session;
const probes = JSON.parse(readFileSync(join(dir, "uk-life-01.probes.json"), "utf8")) as Probe[];

describe("uk-life-01 golden session", () => {
  it("targets the uk-life config", () => {
    expect(session.config_id).toBe("uk-life");
  });

  it("has 125 inputs numbered 1..125 contiguously", () => {
    expect(session.inputs).toHaveLength(125);
    session.inputs.forEach((input, i) => expect(input.turn).toBe(i + 1));
    expect(session.baseline.turns).toBe(125);
  });

  it("has non-empty input text", () => {
    for (const input of session.inputs) expect(input.text.trim().length, `turn ${input.turn}`).toBeGreaterThan(0);
  });
});

describe("uk-life-01 recall probes", () => {
  it("has 12-16 probes", () => {
    expect(probes.length).toBeGreaterThanOrEqual(12);
    expect(probes.length).toBeLessThanOrEqual(16);
  });

  it("keeps after_turn within the session and sorted", () => {
    for (const p of probes) {
      expect(Number.isInteger(p.after_turn)).toBe(true);
      expect(p.after_turn).toBeGreaterThanOrEqual(1);
      expect(p.after_turn).toBeLessThanOrEqual(125);
    }
    const turns = probes.map((p) => p.after_turn);
    expect(turns).toEqual([...turns].sort((a, b) => a - b));
  });

  it("has a question and lowercase keywords for each probe", () => {
    for (const p of probes) {
      expect(p.question.trim().length).toBeGreaterThan(0);
      expect(p.expect_any.length).toBeGreaterThanOrEqual(1);
      for (const k of p.expect_any) {
        expect(k.trim().length).toBeGreaterThan(0);
        expect(k).toBe(k.toLowerCase());
      }
    }
  });

  it("spans early, mid and late with several late recalls of early facts", () => {
    expect(probes.some((p) => p.after_turn <= 30)).toBe(true);
    expect(probes.some((p) => p.after_turn >= 50 && p.after_turn <= 100)).toBe(true);
    expect(probes.filter((p) => p.after_turn >= 100).length).toBeGreaterThanOrEqual(4);
  });
});

const session200 = JSON.parse(readFileSync(join(dir, "uk-life-200.json"), "utf8")) as Session;
const probes200 = JSON.parse(readFileSync(join(dir, "uk-life-200.probes.json"), "utf8")) as Probe[];

describe("uk-life-200 session", () => {
  it("keeps the golden 125 and continues to turn 200", () => {
    expect(session200.config_id).toBe("uk-life");
    expect(session200.inputs).toHaveLength(200);
    expect(session200.baseline.turns).toBe(200);
    session200.inputs.forEach((input, i) => expect(input.turn).toBe(i + 1));
    for (let i = 0; i < session.inputs.length; i++) {
      expect(session200.inputs[i]?.text).toBe(session.inputs[i]?.text);
    }
  });

  it("asks the first-50 facts again after turn 200", () => {
    const early = probes.filter((p) => p.after_turn <= 50);
    const again = probes200.filter((p) => p.after_turn === 200);
    expect(again.map((p) => p.question)).toEqual(early.map((p) => p.question));
    expect(again.length).toBeGreaterThanOrEqual(5);
  });
});

const pirate200 = JSON.parse(readFileSync(join(dir, "pirate-200.json"), "utf8")) as Session;
const pirateProbes = JSON.parse(readFileSync(join(dir, "pirate-200.probes.json"), "utf8")) as Probe[];

describe("pirate-200 session", () => {
  it("is 200 contiguous turns of the pirate book", () => {
    expect(pirate200.config_id).toBe("pirate");
    expect(pirate200.inputs).toHaveLength(200);
    expect(pirate200.baseline.turns).toBe(200);
    pirate200.inputs.forEach((input, i) => expect(input.turn).toBe(i + 1));
    for (const input of pirate200.inputs) expect(input.text.trim().length).toBeGreaterThan(0);
  });

  it("asks the five early facts again after turn 200", () => {
    const early = pirateProbes.filter((p) => p.after_turn < 200);
    const again = pirateProbes.filter((p) => p.after_turn === 200);
    expect(early.length).toBe(5);
    expect(again.map((p) => p.question)).toEqual(early.map((p) => p.question));
  });
});
