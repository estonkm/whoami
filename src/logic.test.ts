import { describe, expect, it } from "vitest";
import { matchesAnswer } from "./match";
import { buildPool, dealRiddles, familyToRiddle, pointsForHints } from "./game";
import { ART_IDS } from "./art";
import { CLUE_ART_IDS, CLUE_ICONS, FAMILY_CLUE_ICON_IDS } from "./clue-catalog";
import { STARTER_RIDDLES } from "./riddles";
import { normalizeFamilyRecord, sanitizeFamilyDraft } from "./storage";

const lightning = STARTER_RIDDLES.find((riddle) => riddle.id === "lightning")!;
const giraffe = STARTER_RIDDLES.find((riddle) => riddle.id === "giraffe")!;
const narwhal = STARTER_RIDDLES.find((riddle) => riddle.id === "narwhal")!;
const vaccine = STARTER_RIDDLES.find((riddle) => riddle.id === "vaccine")!;

describe("starter riddles", () => {
  it("has 31 unique illustrated riddles, with the vaccine riddle first", () => {
    expect(STARTER_RIDDLES).toHaveLength(31);
    expect(STARTER_RIDDLES[0]?.id).toBe("vaccine");
    expect(vaccine).toMatchObject({ tier: "easy", category: "everyday", answer: "Vaccine" });
    expect(new Set(STARTER_RIDDLES.map((riddle) => riddle.id)).size).toBe(31);
    const categories = new Set(STARTER_RIDDLES.map((riddle) => riddle.category));
    expect(categories).toEqual(new Set(["animals", "nature", "space", "everyday"]));
    expect(STARTER_RIDDLES.every((riddle) => riddle.illustrated && riddle.hints.length === 3 && riddle.fact.endsWith("."))).toBe(
      true,
    );
    expect(STARTER_RIDDLES.every((riddle) => ART_IDS.includes(riddle.artId))).toBe(true);
  });

  it("gives every riddle 2 or 3 clue pictures that are not the answer", () => {
    const answerArt = new Set(STARTER_RIDDLES.map((riddle) => riddle.artId));
    for (const riddle of STARTER_RIDDLES) {
      expect(riddle.beats.length).toBeGreaterThanOrEqual(2);
      expect(riddle.beats.length).toBeLessThanOrEqual(3);
      for (const beat of riddle.beats) {
        expect(beat.text.length).toBeGreaterThan(3);
        expect(CLUE_ART_IDS).toContain(beat.artId);
        expect(answerArt.has(beat.artId)).toBe(false);
        expect(CLUE_ICONS[beat.artId].shapes.length).toBeGreaterThanOrEqual(3);
      }
      for (const hint of riddle.hints) {
        expect(CLUE_ART_IDS).toContain(hint.artId);
        expect(answerArt.has(hint.artId)).toBe(false);
        expect(hint.artId).not.toBe(riddle.artId);
      }
    }
    for (const id of FAMILY_CLUE_ICON_IDS) expect(CLUE_ART_IDS).toContain(id);
  });

  it("keeps the three family favorites word for word", () => {
    expect(giraffe).toMatchObject({
      tier: "easy",
      category: "animals",
      clue: "I have a long neck, and I can be found on safari.",
    });
    expect(narwhal).toMatchObject({
      tier: "medium",
      category: "animals",
      clue: "I have a long horn, live like a unicorn, and I know how to swim.",
    });
    expect(lightning).toMatchObject({
      tier: "tricky",
      category: "nature",
      clue: "I come from the sky. I'm white in color. If you touch me, you will die.",
    });
    expect(lightning.hints[0]?.text).toBe("I am the result of little particles rubbing against each other.");
    expect(vaccine.beats.map((beat) => beat.text)).toEqual([
      "I'm made of a very tiny pipe",
      "A lot of kids are scared of me",
      "Without me, you may not be allowed to travel",
    ]);
    expect(vaccine.beats.map((beat) => beat.artId)).toEqual(["c-tiny-pipe", "c-scared-kid", "c-passport-plane"]);
  });

  it("keeps hints and clues from saying the answer outright", () => {
    for (const riddle of STARTER_RIDDLES) {
      const name = riddle.answer.toLowerCase();
      expect(riddle.clue.toLowerCase().includes(name)).toBe(false);
      for (const beat of riddle.beats) expect(beat.text.toLowerCase().includes(name)).toBe(false);
      for (const hint of riddle.hints) expect(hint.text.toLowerCase().includes(name)).toBe(false);
    }
  });
});

describe("matchesAnswer", () => {
  it("forgives case, punctuation, articles, and plurals", () => {
    expect(matchesAnswer("giraffe", "Giraffe")).toBe(true);
    expect(matchesAnswer("A giraffe", "Giraffe")).toBe(true);
    expect(matchesAnswer("the giraffes!", "Giraffe")).toBe(true);
    expect(matchesAnswer("it's a giraffe", "Giraffe")).toBe(true);
    expect(matchesAnswer("a big giraffe", "Giraffe")).toBe(true);
    expect(matchesAnswer("keys", "Key")).toBe(true);
    expect(matchesAnswer("octopuses", "Octopus", ["octopi"])).toBe(true);
    expect(matchesAnswer("volcanoes", "Volcano")).toBe(true);
  });

  it("accepts kid phrasing and close spellings", () => {
    expect(matchesAnswer("lightning bolt", lightning.answer, lightning.aliases)).toBe(true);
    expect(matchesAnswer("a lightning bolt", lightning.answer, lightning.aliases)).toBe(true);
    expect(matchesAnswer("lightening", lightning.answer, lightning.aliases)).toBe(true);
    expect(matchesAnswer("thunderbolt", lightning.answer, lightning.aliases)).toBe(true);
    expect(matchesAnswer("narwhale", narwhal.answer, narwhal.aliases)).toBe(true);
    expect(matchesAnswer("narwal", narwhal.answer, narwhal.aliases)).toBe(true);
    expect(matchesAnswer("giraff", "Giraffe")).toBe(true);
    expect(matchesAnswer("tooth brush", "Toothbrush", ["tooth brush"])).toBe(true);
    for (const alias of ["vaccine", "injection", "shot", "syringe", "needle", "jab", "immunization", "vaccination"]) {
      expect(matchesAnswer(alias, vaccine.answer, vaccine.aliases)).toBe(true);
    }
    expect(matchesAnswer("a shot", vaccine.answer, vaccine.aliases)).toBe(true);
    expect(matchesAnswer("vaccines", vaccine.answer, vaccine.aliases)).toBe(true);
  });

  it("rejects different answers, empty guesses, and bare lookalikes", () => {
    expect(matchesAnswer("elephant", "Giraffe")).toBe(false);
    expect(matchesAnswer("rocket", "Robot")).toBe(false);
    expect(matchesAnswer("sun", "Snowflake")).toBe(false);
    expect(matchesAnswer("bolt", lightning.answer, lightning.aliases)).toBe(false);
    expect(matchesAnswer("unicorn", narwhal.answer, narwhal.aliases)).toBe(false);
    expect(matchesAnswer("a", "Giraffe")).toBe(false);
    expect(matchesAnswer("   ", "Key")).toBe(false);
    expect(matchesAnswer("the", "Sun")).toBe(false);
  });
});

describe("game rules", () => {
  it("lowers points as hints are spent", () => {
    expect(pointsForHints(0)).toBe(100);
    expect(pointsForHints(1)).toBe(70);
    expect(pointsForHints(2)).toBe(40);
    expect(pointsForHints(3)).toBe(20);
    expect(pointsForHints(9)).toBe(20);
  });

  it("deals a round without repeating a riddle", () => {
    const dealt = dealRiddles(STARTER_RIDDLES, 10, () => 0);
    expect(dealt).toHaveLength(10);
    expect(new Set(dealt.map((riddle) => riddle.id)).size).toBe(10);
    expect(dealRiddles(STARTER_RIDDLES, 80, () => 0.2)).toHaveLength(31);
  });

  it("filters the pool and keeps family clues as pictured lines", () => {
    const easyAnimals = buildPool({ tier: "easy", category: "animals", includeFamily: false }, []);
    expect(easyAnimals.map((riddle) => riddle.id).sort()).toEqual(["butterfly", "elephant", "giraffe", "penguin"]);
    const easyEveryday = buildPool({ tier: "easy", category: "everyday", includeFamily: false }, []);
    expect(easyEveryday.map((riddle) => riddle.id)).toContain("vaccine");
    const family = familyToRiddle({
      id: "custom-1",
      answer: "Slippers",
      beats: [
        { text: "I wait by the bed.", artId: "c-bed" },
        { text: "I am soft and warm.", artId: "" },
      ],
      hints: [],
      fact: "",
      tier: "easy",
      category: "everyday",
    });
    expect(family.illustrated).toBe(false);
    expect(family.artId).toBe("monogram");
    expect(family.clue).toBe("I wait by the bed. I am soft and warm.");
    expect(family.beats).toHaveLength(2);
    expect(family.beats[0]?.artId).toBe("c-bed");
  });

  it("sanitizes family drafts and still reads an older single clue", () => {
    const saved = sanitizeFamilyDraft({
      answer: "  Moon boot  ",
      beats: [
        { text: "I walk on dusty ground far away.", artId: "c-moon-night" },
        { text: "", artId: "" },
        { text: "I am worn by visitors.", artId: "not-a-real-icon" },
      ],
      hints: ["", "I am worn by visitors.", ""],
      fact: "They left prints.",
      tier: "medium",
      category: "space",
    });
    expect(saved.ok).toBe(true);
    if (saved.ok) {
      expect(saved.value.answer).toBe("Moon boot");
      expect(saved.value.hints).toEqual(["I am worn by visitors."]);
      expect(saved.value.beats).toEqual([
        { text: "I walk on dusty ground far away.", artId: "" },
        { text: "I am worn by visitors.", artId: "" },
      ]);
    }
    expect(
      sanitizeFamilyDraft({
        answer: "Slippers",
        beats: [{ text: "Only one clue", artId: "" }],
        hints: [],
        fact: "",
        tier: "easy",
        category: "everyday",
      }).ok,
    ).toBe(false);
    expect(
      sanitizeFamilyDraft({ answer: " ", beats: [], hints: [], fact: "", tier: "easy", category: "animals" }).ok,
    ).toBe(false);
    expect(
      normalizeFamilyRecord({
        id: "old-1",
        answer: "Moon boot",
        clue: "I walk on dusty ground far away.",
        hints: ["Visitors wear me."],
        fact: "They left prints.",
        tier: "medium",
        category: "space",
      }),
    ).toMatchObject({
      beats: [{ text: "I walk on dusty ground far away.", artId: "" }],
      hints: ["Visitors wear me."],
    });
  });
});
