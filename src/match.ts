const STOP = new Set(["a", "an", "the", "of", "its", "it", "is", "some", "my", "and"]);

export function normalizePhrase(raw: string): string[] {
  const cleaned = raw
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  if (!cleaned) return [];
  return cleaned.split(/\s+/).filter((word) => word && !STOP.has(word));
}

function wordForms(word: string): string[] {
  const forms = new Set<string>([word]);
  if (word.length <= 3) return [...forms];
  if (word.endsWith("ies") && word.length > 4) forms.add(word.slice(0, -3) + "y");
  if (word.endsWith("es") && word.length > 4) forms.add(word.slice(0, -2));
  if (word.endsWith("s") && !word.endsWith("ss")) forms.add(word.slice(0, -1));
  return [...forms];
}

function phraseForms(words: string[]): string[] {
  const lists = words.map(wordForms);
  const joined: string[] = [];
  const build = (index: number, acc: string[]) => {
    if (index === lists.length) {
      joined.push(acc.join(" "));
      return;
    }
    for (const form of lists[index]) build(index + 1, [...acc, form]);
  };
  build(0, []);
  return joined;
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  let curr = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    [prev, curr] = [curr, prev];
  }
  return prev[b.length];
}

function isClose(a: string, b: string): boolean {
  if (a === b) return true;
  const shorter = Math.min(a.length, b.length);
  const longer = Math.max(a.length, b.length);
  // Short words stay exact so "wind" does not swallow "window", and "toot" does not swallow "tooth".
  if (shorter < 6) return false;
  if (longer - shorter > 2) return false;
  const distance = levenshtein(a, b);
  const limit = longer <= 8 ? 1 : 2;
  return distance > 0 && distance <= limit;
}

/** Forgiving kid matching: case, punctuation, articles, plurals, and near spellings. */
export function matchesAnswer(guessRaw: string, answer: string, aliases: string[] = []): boolean {
  const guessWords = normalizePhrase(guessRaw);
  if (!guessWords.length || guessRaw.trim().length > 80) return false;

  const guessPhrases = phraseForms(guessWords);
  const guessWordSet = new Set(guessWords.flatMap(wordForms));
  const targets = [answer, ...aliases];

  for (const target of targets) {
    const targetWords = normalizePhrase(target);
    if (!targetWords.length) continue;
    const targetPhrases = phraseForms(targetWords);

    for (const guessPhrase of guessPhrases) {
      for (const targetPhrase of targetPhrases) {
        if (guessPhrase === targetPhrase || isClose(guessPhrase, targetPhrase)) return true;
      }
    }

    if (targetWords.length === 1) {
      for (const targetWord of wordForms(targetWords[0])) {
        if (guessWordSet.has(targetWord)) return true;
        for (const guessWord of guessWordSet) {
          if (isClose(guessWord, targetWord)) return true;
        }
      }
    }
  }

  return false;
}

function commonPrefix(a: string, b: string): number {
  const limit = Math.min(a.length, b.length);
  let index = 0;
  while (index < limit && a[index] === b[index]) index += 1;
  return index;
}

/**
 * A near miss is not a correct answer, but it is close enough to encourage.
 * Closeness is the band just outside the accept window:
 * one-letter slips on 4–5 letter words, one extra typo on longer words,
 * a shared stem of at least four letters, or a single word from a longer alias.
 * Words shorter than four letters stay a plain miss so "cat" is not "close" to "car".
 */
export function isNearMiss(guessRaw: string, answer: string, aliases: string[] = []): boolean {
  if (matchesAnswer(guessRaw, answer, aliases)) return false;
  const guessPhrase = normalizePhrase(guessRaw).join(" ");
  const guessWords = normalizePhrase(guessRaw);
  if (!guessPhrase || guessPhrase.length < 4) return false;

  for (const target of [answer, ...aliases]) {
    const phrase = normalizePhrase(target).join(" ");
    const targetWords = normalizePhrase(target);
    if (!phrase) continue;
    const distance = levenshtein(guessPhrase, phrase);
    const longer = Math.max(guessPhrase.length, phrase.length);
    const shorter = Math.min(guessPhrase.length, phrase.length);
    if (longer - shorter <= 3) {
      if (shorter >= 4 && shorter < 6 && distance === 1) return true;
      if (shorter >= 6 && longer <= 8 && distance === 2) return true;
      if (longer > 8 && distance > 0 && distance <= 3) return true;
      const stem = commonPrefix(guessPhrase, phrase);
      if (stem >= 4 && longer - stem <= 4 && distance <= 4) return true;
    }
    if (targetWords.length > 1 && guessWords.length === 1 && targetWords.includes(guessWords[0])) return true;
  }
  return false;
}
