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
await page.addInitScript(() => {
  window.__whoami = { plays: [], spoken: [] };
  class FakeRecognition {
    start() {
      this.onstart?.();
      setTimeout(() => {
        this.onresult?.({
          results: [
            {
              isFinal: false,
              length: 1,
              0: { transcript: "ban" },
            },
          ],
        });
        this.onresult?.({
          results: [
            {
              isFinal: true,
              length: 2,
              0: { transcript: "a bananna" },
              1: { transcript: "banana" },
            },
          ],
        });
        this.onend?.();
      }, 40);
    }
    stop() {
      this.onend?.();
    }
    abort() {
      this.onend?.();
    }
  }
  window.SpeechRecognition = FakeRecognition;
  window.webkitSpeechRecognition = FakeRecognition;
  const synth = window.speechSynthesis;
  if (synth && typeof synth.speak === "function") {
    const speak = synth.speak.bind(synth);
    synth.speak = (utterance) => {
      window.__whoami.spoken.push(String(utterance?.text || ""));
      return speak(utterance);
    };
  }
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function playQuestion() {
    window.__whoami.plays.push(String(this.currentSrc || this.src || ""));
    return play.apply(this, arguments);
  };
});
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

async function playCount() {
  return page.evaluate(() => window.__whoami.plays.length);
}

async function expectQuestionBeforeClues(label, playsBefore) {
  const spokenBefore = await page.evaluate(() => window.__whoami.spoken.length);
  await page.locator("[data-question-cue='on']").waitFor({ timeout: 2500 });
  const during = await page.evaluate(() => ({
    phrase: document.querySelector(".card-intro [data-question-phrase]")?.getAttribute("data-question-phrase") || "",
    clues: document.querySelectorAll(".clue-card").length,
    plays: window.__whoami.plays.slice(),
    spoken: window.__whoami.spoken.slice(),
  }));
  if (during.phrase !== "Who am I?") errors.push(`${label}: phrase was ${during.phrase || "missing"}`);
  if (/…|\.\.\./.test(during.phrase)) errors.push(`${label}: ellipsis in the question`);
  if (during.clues !== 0) errors.push(`${label}: ${during.clues} clue cards showed during Who am I?`);
  if (during.plays.length <= playsBefore) errors.push(`${label}: question clip did not start`);
  if (!during.plays.some((src) => src.includes("/audio/who-am-i.mp3"))) {
    errors.push(`${label}: question clip missing (${during.plays.join(", ") || "none"})`);
  }
  const freshSpoken = during.spoken.slice(spokenBefore);
  if (freshSpoken.some((line) => line === "Who" || line === "am" || line.includes("…") || line.includes("..."))) {
    errors.push(`${label}: question was split (${freshSpoken.join(" | ")})`);
  }
  await page.locator("[data-question-cue='off']").waitFor({ timeout: 7000 });
  await page.locator(".clue-card").first().waitFor({ timeout: 4000 });
  await page.waitForTimeout(900);
  const clueSpeech = await page.evaluate(() => window.__whoami.spoken.filter((line) => line.length > 12));
  if (!clueSpeech.length) errors.push(`${label}: clues were not spoken`);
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
  await page.getByText("Play starts Case 1 right away.").waitFor();
  await page.screenshot({ path: "/tmp/whoami-title.png" });
  if (await overflow()) errors.push("horizontal overflow on title desktop");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "/tmp/whoami-title-phone.png" });
  if (await overflow()) errors.push("horizontal overflow on title phone");
  await page.setViewportSize({ width: 768, height: 1024 });
  if (await overflow()) errors.push("horizontal overflow on title tablet");

  for (const size of [
    { width: 360, height: 640 },
    { width: 390, height: 844 },
    { width: 414, height: 896 },
  ]) {
    await page.setViewportSize(size);
    await page.evaluate(() => window.scrollTo(0, 0));
    const title = await page.locator("h1").boundingBox();
    const play = await page.getByRole("button", { name: "Play", exact: true }).boundingBox();
    const fits = (name, box) => {
      if (!box) {
        errors.push(`${size.width} ${name} missing`);
        return;
      }
      if (box.y < -1 || box.y + box.height > size.height + 1) {
        errors.push(`${size.width} ${name} is not fully on screen (y ${Math.round(box.y)}, bottom ${Math.round(box.y + box.height)})`);
      }
    };
    fits("title", title);
    fits("Play", play);
    if (title && title.y > 140) errors.push(`${size.width}: title starts too low (${Math.round(title.y)})`);
    if (await overflow()) errors.push(`horizontal overflow on title ${size.width}`);
    await page.screenshot({ path: `/tmp/whoami-title-${size.width}.png` });
  }
  await page.setViewportSize({ width: 1280, height: 800 });

  const playsBeforeOpen = await playCount();
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.locator(".app-shell[data-phase='play']").waitFor({ timeout: 2000 });
  await expectQuestionBeforeClues("riddle 1", playsBeforeOpen);
  if (await page.getByRole("heading", { name: "Set the stage" }).count()) {
    throw new Error("Play opened a setup screen");
  }
  await page.locator(".mystery").waitFor();
  await page.locator(".clue-card").first().waitFor({ timeout: 6000 });
  await page.getByRole("timer", { name: "Round timer" }).waitFor();
  const level = await page.locator(".app-shell").getAttribute("data-level");
  const rid = await page.locator("[data-rid]").getAttribute("data-rid");
  if (level !== "1") throw new Error(`Expected level 1, got ${level}`);
  if (rid !== "vaccine") throw new Error(`Expected vaccine opener, got ${rid}`);
  if ((await page.locator(".clue-card").count()) !== 3) throw new Error("Expected 3 starter clue cards");
  await page.locator("[data-worth='100']").waitFor();
  if ((await page.locator(".topic-badge").count()) !== 0) throw new Error("Topic badge showed before the reveal");
  if ((await page.locator(".pics").count()) !== 0) throw new Error("Answer pictures should not be a guessing choice");

  await page.setViewportSize({ width: 360, height: 640 });
  await page.evaluate(() => window.scrollTo(0, 0));
  const phoneMystery = await page.locator(".mystery").boundingBox();
  const phoneClue = await page.locator(".clue-card").first().boundingBox();
  if (!phoneMystery || phoneMystery.y < 0 || phoneMystery.y + phoneMystery.height > 641) {
    errors.push("360 play: Who am I card is not fully on screen");
  }
  if (!phoneClue || phoneClue.y > 520 || phoneClue.y + phoneClue.height > 641) {
    errors.push(
      `360 play: clues are not on screen first (y ${phoneClue ? Math.round(phoneClue.y) : "missing"}, bottom ${phoneClue ? Math.round(phoneClue.y + phoneClue.height) : "missing"})`,
    );
  }
  await page.screenshot({ path: "/tmp/whoami-play-360.png" });
  await page.setViewportSize({ width: 1280, height: 800 });

  await page.getByRole("button", { name: /Get another clue/ }).click();
  await page.locator("[data-clues='4']").waitFor();
  await page.locator("[data-worth='75']").waitFor();
  await page.getByRole("button", { name: /Get another clue/ }).click();
  await page.locator("[data-clues='5']").waitFor();
  await page.locator("[data-worth='50']").waitFor();
  if ((await page.locator(".clue-card").count()) !== 5) throw new Error("Extra clues did not join the storyboard");

  const playsBeforeMiss = await playCount();
  await page.getByLabel("Type a guess").fill("banana");
  await page.getByRole("button", { name: "Guess", exact: true }).click();
  await page.getByText("That's not what I'm looking for. Try again.").waitFor();
  await page.waitForFunction(
    (start) => {
      const plays = window.__whoami.plays.slice(start);
      return plays.some((src) => src.includes("/audio/not-looking.mp3")) && plays.some((src) => src.includes("/audio/who-am-i.mp3"));
    },
    playsBeforeMiss,
    { timeout: 8000 },
  );
  const answerNow = await page.locator("[data-answer]").getAttribute("data-answer");
  if (answerNow === "Vaccine") {
    const playsBeforeClose = await playCount();
    await page.getByLabel("Type a guess").fill("vaxxine");
    await page.getByRole("button", { name: "Guess", exact: true }).click();
    await page.getByText("That's close, but not what I'm looking for.").waitFor();
    await page.waitForFunction(
      (start) => {
        const plays = window.__whoami.plays.slice(start);
        return plays.some((src) => src.includes("/audio/close-looking.mp3")) && plays.some((src) => src.includes("/audio/who-am-i.mp3"));
      },
      playsBeforeClose,
      { timeout: 9000 },
    );
  }
  await page.getByRole("button", { name: "Say it" }).click();
  await page.getByText(/Heard:/).waitFor({ timeout: 2000 });
  await page.getByText(/I heard/).waitFor({ timeout: 2000 });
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
  const playsBeforeNext = await playCount();
  await page.getByRole("button", { name: "Next riddle" }).click();
  await expectQuestionBeforeClues("riddle 2", playsBeforeNext);
  if ((await page.locator("[data-rid]").getAttribute("data-rid")) === "vaccine") {
    throw new Error("Next riddle stayed on the opener");
  }

  for (let round = 2; round <= 7; round += 1) await solveRound(`level 1 round ${round}`);

  await page.getByRole("heading", { name: /Warm-Up complete/ }).waitFor();
  await page.getByText(/Time taken/).waitFor();
  await page.screenshot({ path: "/tmp/whoami-levelup.png" });
  const playsBeforeLevel = await playCount();
  await page.getByRole("button", { name: "Play Case 2" }).click();
  await expectQuestionBeforeClues("level 2", playsBeforeLevel);
  if ((await page.locator(".app-shell").getAttribute("data-level")) !== "2") throw new Error("Did not advance to level 2");
  if ((await page.locator("[data-rid]").getAttribute("data-rid")) === "vaccine") throw new Error("Level 2 replayed the opener");
  if ((await page.locator(".clue-card").count()) !== 3) throw new Error("Level 2 did not open with 3 clues");
  await page.locator("[data-worth='100']").waitFor();

  await page.getByRole("button", { name: /Case 5, Master Detective/ }).click();
  await page.getByText("Poetic puzzles").waitFor();
  const playsBeforeFive = await playCount();
  await page.getByRole("button", { name: "Play Case 5" }).click();
  await expectQuestionBeforeClues("level 5", playsBeforeFive);
  await page.locator("[data-level='5']").waitFor();
  if ((await page.locator(".clue-card").count()) < 3) throw new Error("Level selector did not start a riddle");

  await page.getByRole("button", { name: "End game" }).click();
  await page.getByRole("button", { name: "Yes, go home" }).click();
  await page.getByRole("button", { name: "Play", exact: true }).waitFor();

  const playsBeforeMute = await playCount();
  const spokenBeforeMute = await page.evaluate(() => window.__whoami.spoken.length);
  await page.getByRole("button", { name: "Sound on" }).click();
  await page.getByRole("button", { name: "Voice on" }).click();
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.locator("[data-question-cue='on']").waitFor({ timeout: 2500 });
  const mutedPhrase = await page.locator(".card-intro [data-question-phrase]").getAttribute("data-question-phrase");
  if (mutedPhrase !== "Who am I?") errors.push(`muted cue phrase was ${mutedPhrase || "missing"}`);
  if ((await page.locator(".clue-card").count()) !== 0) errors.push("muted cue showed clues immediately");
  await page.locator(".clue-card").first().waitFor({ timeout: 6000 });
  if ((await playCount()) !== playsBeforeMute) errors.push("muted play still started the question clip");
  if ((await page.evaluate(() => window.__whoami.spoken.length)) !== spokenBeforeMute) {
    errors.push("muted play still spoke");
  }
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
  await page.locator(".family-list").getByText("Case 3: Clever Thinker").waitFor();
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
