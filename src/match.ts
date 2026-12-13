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
