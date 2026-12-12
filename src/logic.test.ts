import { describe, expect, it } from "vitest";
import { matchesAnswer } from "./match";
import { buildPool, dealRiddles, familyToRiddle, pictureChoices, pointsForHints } from "./game";
import { ART_IDS } from "./art";
import { STARTER_RIDDLES } from "./riddles";
import { sanitizeFamilyDraft } from "./storage";

const lightning = STARTER_RIDDLES.find((riddle) => riddle.id === "lightning")!;
const giraffe = STARTER_RIDDLES.find((riddle) => riddle.id === "giraffe")!;
const narwhal = STARTER_RIDDLES.find((riddle) => riddle.id === "narwhal")!;

describe("starter riddles", () => {
  it("has 30 unique illustrated riddles across the four categories", () => {
    expect(STARTER_RIDDLES).toHaveLength(30);
    expect(new Set(STARTER_RIDDLES.map((riddle) => riddle.id)).size).toBe(30);
    const categories = new Set(STARTER_RIDDLES.map((riddle) => riddle.category));
    expect(categories).toEqual(new Set(["animals", "nature", "space", "everyday"]));
    expect(STARTER_RIDDLES.every((riddle) => riddle.illustrated && riddle.hints.length === 3 && riddle.fact.endsWith("."))).toBe(
      true,
    );
    expect(STARTER_RIDDLES.every((riddle) => ART_IDS.includes(riddle.artId))).toBe(true);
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
    expect(lightning.hints[0]).toBe("I am the result of little particles rubbing against each other.");
  });

  it("keeps hints and clues from saying the answer outright", () => {
    for (const riddle of STARTER_RIDDLES) {
      const name = riddle.answer.toLowerCase();
      expect(riddle.clue.toLowerCase().includes(name)).toBe(false);
      for (const hint of riddle.hints) expect(hint.toLowerCase().includes(name)).toBe(false);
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
    expect(dealRiddles(STARTER_RIDDLES, 80, () => 0.2)).toHaveLength(30);
  });

  it("filters the pool and offers four pictures", () => {
    const easyAnimals = buildPool({ tier: "easy", category: "animals", includeFamily: false }, []);
    expect(easyAnimals.map((riddle) => riddle.id).sort()).toEqual(["butterfly", "elephant", "giraffe", "penguin"]);
    const family = familyToRiddle({
      id: "custom-1",
      answer: "Slippers",
      clue: "I wait by the bed.",
      hints: [],
      fact: "",
      tier: "easy",
      category: "everyday",
    });
    expect(family.illustrated).toBe(false);
    expect(pictureChoices(family, STARTER_RIDDLES, () => 0.4)).toBeNull();
    const pictures = pictureChoices(giraffe, STARTER_RIDDLES, () => 0.3);
    expect(pictures).toHaveLength(4);
    expect(pictures!.filter((riddle) => riddle.id === "giraffe")).toHaveLength(1);
    expect(new Set(pictures!.map((riddle) => riddle.id)).size).toBe(4);
  });

  it("sanitizes family drafts", () => {
    const saved = sanitizeFamilyDraft({
      answer: "  Moon boot  ",
      clue: "I walk on dusty ground far away.",
      hints: ["", "I am worn by visitors.", ""],
      fact: "They left prints.",
      tier: "medium",
      category: "space",
    });
    expect(saved.ok).toBe(true);
    if (saved.ok) {
      expect(saved.value.answer).toBe("Moon boot");
      expect(saved.value.hints).toEqual(["I am worn by visitors."]);
    }
    expect(
      sanitizeFamilyDraft({ answer: " ", clue: "", hints: [], fact: "", tier: "easy", category: "animals" }).ok,
    ).toBe(false);
  });
});
