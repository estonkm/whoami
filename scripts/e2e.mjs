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
  if (response.status() === 404) errors.push(`404 ${response.url()}`);
});

async function overflow() {
  return page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
}

try {
  await page.goto(base, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: /who/i }).waitFor();
  await page.getByRole("button", { name: "Sound on" }).waitFor();
  await page.getByRole("button", { name: "Voice on" }).waitFor();
  await page.getByRole("slider", { name: "Volume" }).waitFor();
  await page.screenshot({ path: "/tmp/whoami-title.png" });
  if (await overflow()) errors.push("horizontal overflow on title desktop");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "/tmp/whoami-title-phone.png" });
  if (await overflow()) errors.push("horizontal overflow on title phone");
  await page.setViewportSize({ width: 768, height: 1024 });
  if (await overflow()) errors.push("horizontal overflow on title tablet");
  await page.setViewportSize({ width: 1280, height: 800 });

  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.getByRole("button", { name: /Start \d+ riddles/ }).click();
  const introStarted = Date.now();
  await page.locator(".card-intro .drama").waitFor();
  const earlyCards = await page.locator(".clue-card").count();
  if (earlyCards > 0 && Date.now() - introStarted < 1200) {
    errors.push(`clue cards appeared during the Who am I intro (${earlyCards})`);
  }
  if (await page.locator("[data-choice], .guess-column .pic").count()) {
    errors.push("multiple-choice answer cards are still on the stage");
  }

  for (let round = 1; round <= 5; round += 1) {
    await page.locator(".clue").waitFor({ state: "visible", timeout: 6000 });
    await page.locator(".clue-card").nth(1).waitFor({ timeout: 6000 });
    const rid = await page.locator("[data-rid]").getAttribute("data-rid");
    if (!rid) throw new Error(`Missing riddle id on round ${round}`);
    const clue = (await page.locator(".clue").innerText()).trim();
    if (clue.length < 8) throw new Error(`Clue missing on round ${round}`);
    const cardCount = await page.locator(".clue-card").count();
    if (cardCount < 2 || cardCount > 3) throw new Error(`Expected 2 or 3 clue cards on round ${round}, saw ${cardCount}`);
    const cardArts = await page.locator(".clue-card").evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-clue-art")));
    if (cardArts.some((art) => !art || art === rid)) throw new Error(`Clue art looks like the answer on round ${round}`);
    if (await page.locator("[data-choice]").count()) throw new Error("Answer choice cards came back");

    if (round === 1) {
      await page.getByLabel("Type your guess").fill("banana");
      await page.getByRole("button", { name: "Guess", exact: true }).click();
      await page.locator(".nudge").waitFor();
      await page.getByRole("button", { name: "Use a hint" }).click();
      await page.getByText("Worth 70").waitFor();
      await page.locator(".hint-list .clue-illustration").waitFor();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "/tmp/whoami-play.png" });
      if (await overflow()) errors.push("horizontal overflow during play");
      await page.setViewportSize({ width: 390, height: 844 });
      await page.screenshot({ path: "/tmp/whoami-play-phone.png" });
      if (await overflow()) errors.push("horizontal overflow during play on phone");
      await page.setViewportSize({ width: 1280, height: 800 });
    } else if (round === 2) {
      await page.getByLabel("Type your guess").fill("nope");
      await page.getByRole("button", { name: "Guess", exact: true }).click();
      await page.locator(".nudge").waitFor();
      await page.getByLabel("Type your guess").fill(rid);
      await page.getByRole("button", { name: "Guess", exact: true }).click();
    } else if (round === 3) {
      await page.getByRole("button", { name: /Say it|Listening/ }).click();
      await page.waitForTimeout(400);
      await page.getByLabel("Type your guess").fill(rid);
      await page.getByRole("button", { name: "Guess", exact: true }).click();
    } else if (round === 4) {
      await page.getByRole("button", { name: "We're stumped" }).click();
      await page.getByRole("button", { name: "Show the answer" }).click();
    } else {
      await page.getByLabel("Type your guess").fill(rid);
      await page.getByRole("button", { name: "Guess", exact: true }).click();
    }

    if (round === 1) {
      await page.getByLabel("Type your guess").fill(rid);
      await page.getByRole("button", { name: "Guess", exact: true }).click();
    }

    await page.locator(".flip-inner.is-flipped").waitFor({ timeout: 4000 });
    await page.locator(".face.back .illustration").waitFor();
    await page.getByRole("heading", { level: 2, name: new RegExp(`^${rid}$`, "i") }).waitFor({ timeout: 4000 });
    const fact = (await page.locator(".fact").innerText()).trim();
    if (!fact.endsWith(".")) throw new Error(`Fact missing for ${rid}`);
    if (round === 1) {
      await page.getByText("70", { exact: true }).waitFor();
      await page.waitForTimeout(1100);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "/tmp/whoami-reveal.png" });
    }
    if (round === 4) await page.locator(".points-banner strong", { hasText: /^0$/ }).waitFor();
    await page.getByRole("button", { name: /Next riddle|See the finale|Pass to / }).click();
  }

  await page.getByText("The curtain falls").waitFor();
  await page.screenshot({ path: "/tmp/whoami-finale.png" });

  await page.getByRole("button", { name: "Home" }).click();
  await page.getByRole("button", { name: "Family Riddles" }).click();
  await page.getByRole("textbox", { name: "Clue 1" }).fill("I shine at breakfast and I am round.");
  await page.getByRole("textbox", { name: "Clue 2" }).fill("I am yellow and I love syrup.");
  await page.getByRole("button", { name: "Choose a picture for clue 1" }).click();
  await page.getByRole("button", { name: "Tiny pipe" }).click();
  await page.getByLabel("Answer").fill("Pancake");
  await page.getByLabel("Hint 1 (optional, keep it puzzling)").fill("I am cooked in a pan.");
  await page.getByLabel("Fun fact (one sentence)").fill("A pancake can be as small as a coin.");
  await page.getByRole("button", { name: "Save to the family book" }).click();
  await page.getByText("Pancake").waitFor();
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Family Riddles" }).click();
  await page.getByText("Pancake").waitFor();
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
