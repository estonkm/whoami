import { describe, expect, it } from "vitest";
import { ART_IDS } from "./art";
import { hasClueIcon } from "./clue-art";
import { CLUE_SCENES, hasClueScene } from "./clue-scenes";
import { parseBit } from "./clue-art";
import { buildPool, dealLevel, dealRiddles, familyToRiddle, formatClock, pointsForExtras, pointsForRound, speedBonus, starsFor } from "./game";
import { isNearMiss, matchesAnswer } from "./match";
import { CLUE_PICKER } from "./picker";
import { STARTER_RIDDLES } from "./riddles";
import { loadFamily, sanitizeFamilyDraft } from "./storage";
import type { Level, Topic } from "./types";

const lightning = STARTER_RIDDLES.find((riddle) => riddle.id === "lightning")!;
const giraffe = STARTER_RIDDLES.find((riddle) => riddle.id === "giraffe")!;
const narwhal = STARTER_RIDDLES.find((riddle) => riddle.id === "narwhal")!;
const fart = STARTER_RIDDLES.find((riddle) => riddle.id === "fart")!;

const BANNED: Record<string, string[]> = {
  fart: ["smell", "smelly", "stink", "stinky", "odor", "odour", "fart", "toot", "poot", "gas", "wind", "flatulence"],
  yawn: ["yawn", "yawning"],
  snore: ["snore", "snoring"],
  hiccup: ["hiccup", "hiccups", "hiccough", "hic"],
  tickle: ["tickle", "tickling", "laugh", "laughing"],
  sneeze: ["sneeze", "sneezing", "achoo"],
  booger: ["booger", "boogers", "bogey", "nose", "nostril"],
  lightning: ["lightning", "thunder", "bolt", "die", "death"],
};

function hasWord(text: string, word: string): boolean {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}\\b`, "i").test(text);
}

describe("starter riddles", () => {
  it("spreads original riddles across five levels and every world", () => {
    expect(STARTER_RIDDLES.length).toBeGreaterThanOrEqual(60);
    expect(new Set(STARTER_RIDDLES.map((riddle) => riddle.id)).size).toBe(STARTER_RIDDLES.length);
    const topics = new Set(STARTER_RIDDLES.map((riddle) => riddle.topic));
    expect(topics).toEqual(new Set<Topic>(["maths", "science", "home", "school", "beach", "nature", "giggles"]));
    for (const level of [1, 2, 3, 4, 5] as Level[]) {
      const count = STARTER_RIDDLES.filter((riddle) => riddle.level === level).length;
      expect(count).toBeGreaterThanOrEqual(12);
      expect(count).toBeLessThanOrEqual(14);
    }
    expect(STARTER_RIDDLES[0]?.id).toBe("vaccine");
    expect(STARTER_RIDDLES[0]?.level).toBe(1);
  });

  it("opens with three clues and two or three extras, each with its own picture", () => {
    for (const riddle of STARTER_RIDDLES) {
      expect(riddle.clues.length).toBeGreaterThanOrEqual(5);
      expect(riddle.clues.length).toBeLessThanOrEqual(6);
      expect(riddle.fact.endsWith(".")).toBe(true);
      expect(ART_IDS).toContain(riddle.artId);
      for (const clue of riddle.clues) {
        expect(hasClueScene(clue.artId)).toBe(true);
        expect(clue.text.length).toBeGreaterThan(8);
      }
    }
  });

  it("keeps the favorite lines and the cheeky fart riddle word for word", () => {
    expect(giraffe.clues[0]?.text).toBe("I have a long neck, and I can be found on safari.");
    expect(narwhal.clues[0]?.text).toBe("I have a long horn, live like a unicorn, and I know how to swim.");
    expect(lightning.clues[1]?.text).toBe("I am the result of little particles rubbing against each other.");
    expect(lightning.level).toBe(5);
    expect(fart.level).toBe(3);
    expect(fart.clues.map((clue) => clue.text)).toEqual([
      "You can't see me and you can't touch me, yet everyone knows when I've arrived.",
      "I belong to one person, though nobody ever wants to claim me.",
      "A lot of people don't like me—yet I almost always make kids giggle.",
      "I can announce myself loudly, or sneak into a room without making a single sound.",
      "I'm made inside you after lunch, and I'm always in a hurry to escape into the air.",
    ]);
  });

  it("keeps clues from saying the answer or an easy giveaway", () => {
    for (const riddle of STARTER_RIDDLES) {
      const banned = [riddle.answer, ...(BANNED[riddle.id] ?? [])];
      for (const clue of riddle.clues) {
        for (const word of banned) expect(hasWord(clue.text, word)).toBe(false);
      }
    }
  });

  it("draws every clue picture from a real icon", () => {
    for (const scene of Object.values(CLUE_SCENES)) {
      for (const spec of scene.bits) expect(hasClueIcon(parseBit(spec).i)).toBe(true);
    }
    for (const picker of CLUE_PICKER) expect(hasClueScene(picker.id)).toBe(true);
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
    expect(matchesAnswer("a fart", fart.answer, fart.aliases)).toBe(true);
    expect(matchesAnswer("toots", fart.answer, fart.aliases)).toBe(true);
    expect(matchesAnswer("passing gas", fart.answer, fart.aliases)).toBe(true);
    expect(matchesAnswer("breaking wind", fart.answer, fart.aliases)).toBe(true);
    expect(matchesAnswer("flatulence", fart.answer, fart.aliases)).toBe(true);
    expect(matchesAnswer("poot", fart.answer, fart.aliases)).toBe(true);
  });

  it("rejects different answers, empty guesses, and short lookalikes", () => {
    expect(matchesAnswer("elephant", "Giraffe")).toBe(false);
    expect(matchesAnswer("rocket", "Robot")).toBe(false);
    expect(matchesAnswer("sun", "Snowflake")).toBe(false);
    expect(matchesAnswer("bolt", lightning.answer, lightning.aliases)).toBe(false);
    expect(matchesAnswer("unicorn", narwhal.answer, narwhal.aliases)).toBe(false);
    expect(matchesAnswer("window", fart.answer, fart.aliases)).toBe(false);
    expect(matchesAnswer("tooth", fart.answer, fart.aliases)).toBe(false);
    expect(matchesAnswer("shelf", "Seashell", ["shell"])).toBe(false);
    expect(matchesAnswer("a", "Giraffe")).toBe(false);
    expect(matchesAnswer("   ", "Key")).toBe(false);
    expect(matchesAnswer("the", "Sun")).toBe(false);
  });

  it("treats a near miss as close without calling it correct", () => {
    expect(isNearMiss("rainbwo", "Rainbow")).toBe(true);
    expect(matchesAnswer("rainbwo", "Rainbow")).toBe(false);
    expect(isNearMiss("rainb", "Rainbow")).toBe(true);
    expect(isNearMiss("girafee", "Giraffe")).toBe(false);
    expect(matchesAnswer("giraffe", "Giraffe")).toBe(true);
    expect(isNearMiss("elephant", "Giraffe")).toBe(false);
    expect(isNearMiss("cat", "Car")).toBe(false);
    expect(matchesAnswer("bolt", lightning.answer, lightning.aliases)).toBe(false);
    expect(isNearMiss("bolt", lightning.answer, lightning.aliases)).toBe(true);
    expect(isNearMiss("elephant", "Giraffe")).toBe(false);
  });
});

describe("game rules", () => {
  it("adds a small speed bonus and formats the count-up clock", () => {
    expect(formatClock(0)).toBe("0:00");
    expect(formatClock(65)).toBe("1:05");
    expect(formatClock(300)).toBe("5:00");
    expect(speedBonus(0, 300)).toBe(20);
    expect(speedBonus(150, 300)).toBe(10);
    expect(speedBonus(300, 300)).toBe(0);
    expect(speedBonus(12, 0)).toBe(0);
    expect(pointsForRound(0, 0, 300, false)).toBe(120);
    expect(pointsForRound(1, 150, 300, false)).toBe(85);
    expect(pointsForRound(0, 10, 300, true)).toBe(0);
    expect(pointsForRound(2, 20, 0, false)).toBe(50);
  });

  it("drops points as extra clues are unlocked", () => {
    expect(pointsForExtras(0)).toBe(100);
    expect(pointsForExtras(1)).toBe(75);
    expect(pointsForExtras(2)).toBe(50);
    expect(pointsForExtras(3)).toBe(25);
    expect(pointsForExtras(9)).toBe(25);
  });

  it("awards stars from how many points a level kept", () => {
    expect(starsFor(700, 7)).toBe(3);
    expect(starsFor(420, 7)).toBe(2);
    expect(starsFor(100, 7)).toBe(1);
  });

  it("opens level 1 with vaccine, then shuffles the rest", () => {
    const pool = buildPool({ level: 1, topic: "mix", includeFamily: false }, []);
    const dealt = dealLevel(pool, () => 0.99);
    expect(dealt[0]?.id).toBe("vaccine");
    expect(dealt).toHaveLength(7);
    expect(new Set(dealt.map((riddle) => riddle.id)).size).toBe(7);
    const maths = dealLevel(buildPool({ level: 1, topic: "maths", includeFamily: false }, []), () => 0.2);
    expect(maths.every((riddle) => riddle.id !== "vaccine")).toBe(true);
    expect(dealRiddles(STARTER_RIDDLES, 80, () => 0.2)).toHaveLength(STARTER_RIDDLES.length);
    const recent = pool.slice(0, 7).map((riddle) => riddle.id);
    const later = dealLevel(pool, () => 0.2, recent);
    expect(later).toHaveLength(7);
    expect(later.some((riddle) => !recent.includes(riddle.id))).toBe(true);
    expect(later[0]?.id).not.toBe("vaccine");
  });

  it("turns a family riddle into a playable card without answer pictures", () => {
    const family = familyToRiddle({
      id: "custom-1",
      answer: "Slippers",
      clues: [
        { text: "I wait by the bed.", artId: "pick-bed" },
        { text: "I am soft and come in a pair.", artId: "pick-heart" },
        { text: "Feet say hello to me.", artId: "pick-paw" },
      ],
      fact: "",
      level: 2,
      topic: "home",
    });
    expect(family.artId).toBe("monogram");
    expect(family.clues).toHaveLength(3);
    expect(family.fact).toContain("family");
    const pool = buildPool({ level: 2, topic: "home", includeFamily: true }, [
      {
        id: "custom-1",
        answer: "Slippers",
        clues: family.clues,
        fact: "",
        level: 2,
        topic: "home",
      },
    ]);
    expect(pool.some((riddle) => riddle.id === "custom-1")).toBe(true);
  });

  it("sanitizes new family drafts and still reads the old saved shape", () => {
    const saved = sanitizeFamilyDraft({
      answer: "  Moon boot  ",
      clues: [
        { text: "I walk on dusty ground far away.", artId: "pick-moon" },
        { text: "I am worn by visitors.", artId: "not-a-real-picture" },
        { text: "I leave a print.", artId: "pick-star" },
        { text: "", artId: "pick-spark" },
      ],
      fact: "They left prints.",
      level: 3,
      topic: "science",
    });
    expect(saved.ok).toBe(true);
    if (saved.ok) {
      expect(saved.value.answer).toBe("Moon boot");
      expect(saved.value.clues).toHaveLength(3);
      expect(saved.value.clues[1]?.artId).not.toBe("not-a-real-picture");
      expect(saved.value.level).toBe(3);
    }
    expect(
      sanitizeFamilyDraft({
        answer: " ",
        clues: [{ text: "Only one.", artId: "pick-star" }],
        fact: "",
        level: 1,
        topic: "home",
      }).ok,
    ).toBe(false);

    const store = new Map<string, string>();
    const localStorage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
    };
    viStub(localStorage);
    localStorage.setItem(
      "whoami.familyRiddles.v1",
      JSON.stringify([
        {
          id: "old-1",
          answer: "Moon boot",
          clue: "I walk on dusty ground far away.",
          hints: ["I am worn by visitors.", "I am bulky."],
          fact: "They left prints.",
          tier: "medium",
          category: "space",
        },
      ]),
    );
    const loaded = loadFamily();
    expect(loaded).toHaveLength(1);
    expect(loaded[0]?.level).toBe(3);
    expect(loaded[0]?.topic).toBe("science");
    expect(loaded[0]?.clues.map((clue) => clue.text)).toEqual([
      "I walk on dusty ground far away.",
      "I am worn by visitors.",
      "I am bulky.",
    ]);
    expect(loaded[0]?.clues.every((clue) => clue.artId.startsWith("pick-"))).toBe(true);
  });
});

function viStub(storage: { getItem: (key: string) => string | null; setItem: (key: string, value: string) => void }) {
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: storage });
}
