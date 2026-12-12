import { useEffect, useId, useState } from "react";
import { sanitizeFamilyDraft } from "../storage";
import type { Category, FamilyRiddle, Tier } from "../types";
import { CATEGORY_LABEL, TIER_LABEL } from "../types";

export function FamilyDrawer({
  open,
  riddles,
  onClose,
  onSave,
  onDelete,
}: {
  open: boolean;
  riddles: FamilyRiddle[];
  onClose: () => void;
  onSave: (riddle: FamilyRiddle) => void;
  onDelete: (id: string) => void;
}) {
  const titleId = useId();
  const [answer, setAnswer] = useState("");
  const [clue, setClue] = useState("");
  const [hints, setHints] = useState(["", "", ""]);
  const [fact, setFact] = useState("");
  const [tier, setTier] = useState<Tier>("easy");
  const [category, setCategory] = useState<Category>("everyday");
  const [error, setError] = useState("");
  const [pending, setPending] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const save = () => {
    if (riddles.length >= 100) {
      setError("The family book is full (100 riddles). Delete one to add another.");
      return;
    }
    const result = sanitizeFamilyDraft({ answer, clue, hints, fact, tier, category });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onSave(result.value);
    setAnswer("");
    setClue("");
    setHints(["", "", ""]);
    setFact("");
    setError("");
  };

  return (
    <>
      <button type="button" className="backdrop" aria-label="Close family riddles" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="drawer-head">
          <h2 id={titleId}>Family riddles</h2>
          <button type="button" className="btn line" onClick={onClose}>
            Close
          </button>
        </div>
        <p className="lede">Parents can tuck extra mysteries in this book. They stay on this device.</p>
        {riddles.length === 0 ? (
          <p>No family riddles yet. The first one gets a place of honor.</p>
        ) : (
          <ul className="family-list">
            {riddles.map((riddle) => (
              <li key={riddle.id}>
                <p>
                  <strong>{riddle.answer}</strong>
                  <br />
                  {riddle.clue}
                </p>
                {pending === riddle.id ? (
                  <div className="inline-actions">
                    <button type="button" className="btn line" onClick={() => onDelete(riddle.id)}>
                      Remove
                    </button>
                    <button type="button" className="text-btn" onClick={() => setPending(null)}>
                      Keep
                    </button>
                  </div>
                ) : (
                  <button type="button" className="text-btn" onClick={() => setPending(riddle.id)}>
                    Delete
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}

        <h3 className="stack-title">Add a riddle</h3>
        {error && <p className="form-error">{error}</p>}
        <label className="field">
          <span>Clue</span>
          <textarea value={clue} maxLength={280} onChange={(event) => setClue(event.target.value)} />
        </label>
        <label className="field">
          <span>Answer</span>
          <input value={answer} maxLength={40} onChange={(event) => setAnswer(event.target.value)} />
        </label>
        {hints.map((hint, index) => (
          <label className="field" key={index}>
            <span>Hint {index + 1} (optional, keep it puzzling)</span>
            <input
              value={hint}
              maxLength={140}
              onChange={(event) =>
                setHints((prev) => prev.map((item, i) => (i === index ? event.target.value : item)))
              }
            />
          </label>
        ))}
        <label className="field">
          <span>Fun fact (one sentence)</span>
          <input value={fact} maxLength={180} onChange={(event) => setFact(event.target.value)} />
        </label>
        <div className="two">
          <label className="field">
            <span>Tier</span>
            <select value={tier} onChange={(event) => setTier(event.target.value as Tier)}>
              {(Object.keys(TIER_LABEL) as Tier[]).map((item) => (
                <option key={item} value={item}>
                  {TIER_LABEL[item]}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Category</span>
            <select value={category} onChange={(event) => setCategory(event.target.value as Category)}>
              {(Object.keys(CATEGORY_LABEL) as Category[]).map((item) => (
                <option key={item} value={item}>
                  {CATEGORY_LABEL[item]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button type="button" className="btn teal xl block" onClick={save}>
          Save to the family book
        </button>
      </aside>
    </>
  );
}
