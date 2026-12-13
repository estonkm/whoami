import { chromium } from "playwright-core";

const base = process.env.WHOAMI_URL ?? "http://127.0.0.1:4173/whoami/";
const errors = [];

const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome-stable",
  headless: true,
  args: [
    "--use-fake-ui-for-media-stream",
    "--use-fake-device-for-media-stream",
    "--autoplay-policy=no-user-gesture-required",
    "--no-sandbox",
  ],
});

const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
page.on("console", (message) => {
  if (message.type() === "error") errors.push(`console: ${message.text()}`);
});
page.on("response", (response) => {
  const status = response.status();
  if (status < 400) return;
  const url = response.url();
  if (url.startsWith("data:") || url.startsWith("blob:")) return;
  errors.push(`${status} ${url}`);
});

async function overflow() {
  return page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
}

async function solveRound(label) {
  await page.locator(".clue-card").first().waitFor({ timeout: 6000 });
  const answer = await page.locator("[data-answer]").getAttribute("data-answer");
  if (!answer) throw new Error(`Missing answer on ${label}`);
  await page.getByLabel("Type a guess").fill(answer);
  await page.getByRole("button", { name: "Guess", exact: true }).click();
  await page.locator(".fact").waitFor({ timeout: 4000 });
  const fact = (await page.locator(".fact").innerText()).trim();
  if (!fact.endsWith(".")) throw new Error(`Fact missing for ${label}`);
  await page.locator(".topic-badge").waitFor();
  await page.getByRole("button", { name: /Next riddle|Level up!|See the finale/ }).click();
}

try {
  await page.goto(base, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: /who/i }).waitFor();
  await page.getByRole("button", { name: "Sound on" }).waitFor();
  await page.getByRole("button", { name: "Voice on" }).waitFor();
  await page.getByRole("slider", { name: "Volume" }).waitFor();
  await page.getByText("Play starts Level 1 right away.").waitFor();
  await page.screenshot({ path: "/tmp/whoami-title.png" });
  if (await overflow()) errors.push("horizontal overflow on title desktop");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "/tmp/whoami-title-phone.png" });
  if (await overflow()) errors.push("horizontal overflow on title phone");
  await page.setViewportSize({ width: 768, height: 1024 });
  if (await overflow()) errors.push("horizontal overflow on title tablet");
  await page.setViewportSize({ width: 1280, height: 800 });

  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.locator(".app-shell[data-phase='play']").waitFor({ timeout: 2000 });
  if (await page.getByRole("heading", { name: "Set the stage" }).count()) {
    throw new Error("Play opened a setup screen");
  }
  await page.locator(".mystery").waitFor();
  await page.locator(".clue-card").first().waitFor({ timeout: 6000 });
  const level = await page.locator(".app-shell").getAttribute("data-level");
  const rid = await page.locator("[data-rid]").getAttribute("data-rid");
  if (level !== "1") throw new Error(`Expected level 1, got ${level}`);
  if (rid !== "vaccine") throw new Error(`Expected vaccine opener, got ${rid}`);
  if ((await page.locator(".clue-card").count()) !== 3) throw new Error("Expected 3 starter clue cards");
  await page.locator("[data-worth='100']").waitFor();
  if ((await page.locator(".topic-badge").count()) !== 0) throw new Error("Topic badge showed before the reveal");
  if ((await page.locator(".pics").count()) !== 0) throw new Error("Answer pictures should not be a guessing choice");

  await page.getByRole("button", { name: /Get another clue/ }).click();
  await page.locator("[data-clues='4']").waitFor();
  await page.locator("[data-worth='75']").waitFor();
  await page.getByRole("button", { name: /Get another clue/ }).click();
  await page.locator("[data-clues='5']").waitFor();
  await page.locator("[data-worth='50']").waitFor();
  if ((await page.locator(".clue-card").count()) !== 5) throw new Error("Extra clues did not join the storyboard");

  await page.getByLabel("Type a guess").fill("banana");
  await page.getByRole("button", { name: "Guess", exact: true }).click();
  await page.locator(".nudge").waitFor();
  await page.getByRole("button", { name: /Say it|Listening/ }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: "/tmp/whoami-play.png" });
  if (await overflow()) errors.push("horizontal overflow during play");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "/tmp/whoami-play-phone.png" });
  if (await overflow()) errors.push("horizontal overflow during play on phone");
  await page.setViewportSize({ width: 1280, height: 800 });

  await page.getByLabel("Type a guess").fill("vaccine");
  await page.getByRole("button", { name: "Guess", exact: true }).click();
  await page.getByRole("heading", { level: 2, name: "Vaccine" }).waitFor({ timeout: 4000 });
  await page.getByText("Nature & Wildlife").waitFor();
  await page.locator(".fact").waitFor();
  await page.waitForTimeout(1100);
  await page.screenshot({ path: "/tmp/whoami-reveal.png" });
  await page.getByRole("button", { name: "Next riddle" }).click();

  for (let round = 2; round <= 7; round += 1) await solveRound(`level 1 round ${round}`);

  await page.getByRole("heading", { name: /Warm-Up complete/ }).waitFor();
  await page.screenshot({ path: "/tmp/whoami-levelup.png" });
  await page.getByRole("button", { name: "Play Level 2" }).click();
  await page.locator(".clue-card").first().waitFor({ timeout: 6000 });
  if ((await page.locator(".app-shell").getAttribute("data-level")) !== "2") throw new Error("Did not advance to level 2");
  if ((await page.locator("[data-rid]").getAttribute("data-rid")) === "vaccine") throw new Error("Level 2 replayed the opener");
  if ((await page.locator(".clue-card").count()) !== 3) throw new Error("Level 2 did not open with 3 clues");
  await page.locator("[data-worth='100']").waitFor();

  await page.getByRole("button", { name: /Level 5, Master Detective/ }).click();
  await page.getByText("Poetic puzzles").waitFor();
  await page.getByRole("button", { name: "Play Level 5" }).click();
  await page.locator("[data-level='5']").waitFor();
  await page.locator(".clue-card").first().waitFor();
  if ((await page.locator(".clue-card").count()) < 3) throw new Error("Level selector did not start a riddle");

  await page.getByRole("button", { name: "End game" }).click();
  await page.getByRole("button", { name: "Yes, go home" }).click();
  await page.getByRole("button", { name: "Play", exact: true }).waitFor();

  await page.evaluate(() => {
    localStorage.setItem(
      "whoami.familyRiddles.v1",
      JSON.stringify([
        {
          id: "old-1",
          answer: "Moon boot",
          clue: "I walk on dusty ground far away.",
          hints: ["I am worn by visitors."],
          fact: "They left prints.",
          tier: "medium",
          category: "space",
        },
      ]),
    );
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Family Riddles" }).click();
  await page.locator(".family-list").getByText("Moon boot").waitFor();
  await page.locator(".family-list").getByText("Level 3: Clever Thinker").waitFor();
  await page.getByLabel("Starter clue 1").fill("I shine at breakfast and I am round and yellow.");
  await page.getByLabel("Starter clue 2").fill("A pan is my stage.");
  await page.getByLabel("Starter clue 3").fill("Syrup likes to sit on me.");
  await page.getByLabel("Answer").fill("Pancake");
  await page.getByLabel("Fun fact (one sentence)").fill("A pancake can be as small as a coin.");
  await page.getByRole("combobox", { name: "Level", exact: true }).selectOption("2");
  await page.getByRole("button", { name: "Choose a picture" }).first().click();
  await page.getByRole("button", { name: "Sunshine" }).click();
  await page.getByRole("button", { name: "Save to the family book" }).click();
  await page.getByText("Pancake").waitFor();
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Family Riddles" }).click();
  await page.getByText("Pancake").waitFor();
  await page.getByText("Moon boot").waitFor();
  await page.screenshot({ path: "/tmp/whoami-family.png" });
} catch (error) {
  errors.push(`test: ${error instanceof Error ? error.stack : String(error)}`);
  await page.screenshot({ path: "/tmp/whoami-failure.png" }).catch(() => undefined);
} finally {
  await browser.close();
}

if (errors.length) {
  console.error(errors.join("\n\n"));
  process.exit(1);
}
console.log("e2e ok");
