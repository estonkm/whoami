import { useEffect, useId, useState } from "react";
import { ClueArt } from "../clue-art";
import { CLUE_PICKER, DEFAULT_PICKER_ID } from "../picker";
import { sanitizeFamilyDraft } from "../storage";
import type { ClueCard, FamilyRiddle, Level, Topic } from "../types";
import { LEVELS, TOPIC_LABEL, TOPICS, levelInfo } from "../types";

function blankClue(): ClueCard {
  return { text: "", artId: DEFAULT_PICKER_ID };
}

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
  const [starters, setStarters] = useState<ClueCard[]>([blankClue(), blankClue(), blankClue()]);
  const [extras, setExtras] = useState<ClueCard[]>([]);
  const [fact, setFact] = useState("");
  const [level, setLevel] = useState<Level>(1);
  const [topic, setTopic] = useState<Topic>("home");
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
    const result = sanitizeFamilyDraft({
      answer,
      clues: [...starters, ...extras],
      fact,
      level,
      topic,
    });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onSave(result.value);
    setAnswer("");
    setStarters([blankClue(), blankClue(), blankClue()]);
    setExtras([]);
    setFact("");
    setError("");
  };

  const updateClue = (list: "starters" | "extras", index: number, patch: Partial<ClueCard>) => {
    const setter = list === "starters" ? setStarters : setExtras;
    setter((prev) => prev.map((clue, i) => (i === index ? { ...clue, ...patch } : clue)));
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
                  Level {riddle.level}: {levelInfo(riddle.level).name}
                  <br />
                  {riddle.clues[0]?.text}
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
        <p className="lede">Three starter clues begin the story. Extra clues stay puzzling, not giveaways.</p>
        {error && <p className="form-error">{error}</p>}
        {starters.map((clue, index) => (
          <ClueField
            key={`starter-${index}`}
            label={`Starter clue ${index + 1}`}
            clue={clue}
            onText={(text) => updateClue("starters", index, { text })}
            onArt={(artId) => updateClue("starters", index, { artId })}
          />
        ))}
        {extras.map((clue, index) => (
          <ClueField
            key={`extra-${index}`}
            label={`Extra clue ${index + 4}`}
            clue={clue}
            onText={(text) => updateClue("extras", index, { text })}
            onArt={(artId) => updateClue("extras", index, { artId })}
          />
        ))}
        {extras.length < 3 && (
          <button type="button" className="btn line block" onClick={() => setExtras((prev) => [...prev, blankClue()])}>
            Add an extra clue
          </button>
        )}
        <label className="field">
          <span>Answer</span>
          <input aria-label="Answer" value={answer} maxLength={40} onChange={(event) => setAnswer(event.target.value)} />
        </label>
        <label className="field">
          <span>Fun fact (one sentence)</span>
          <input aria-label="Fun fact (one sentence)" value={fact} maxLength={180} onChange={(event) => setFact(event.target.value)} />
        </label>
        <div className="two">
          <label className="field">
            <span>Level</span>
            <select aria-label="Level" value={level} onChange={(event) => setLevel(Number(event.target.value) as Level)}>
              {LEVELS.map((item) => (
                <option key={item.id} value={item.id}>
                  Level {item.id}: {item.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Topic</span>
            <select aria-label="Topic" value={topic} onChange={(event) => setTopic(event.target.value as Topic)}>
              {TOPICS.map((item) => (
                <option key={item} value={item}>
                  {TOPIC_LABEL[item]}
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

function ClueField({
  label,
  clue,
  onText,
  onArt,
}: {
  label: string;
  clue: ClueCard;
  onText: (text: string) => void;
  onArt: (artId: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="field">
      <span>{label}</span>
      <input aria-label={label} value={clue.text} maxLength={160} onChange={(event) => onText(event.target.value)} />
      <div className="picker">
        <button type="button" className="picker-current" onClick={() => setOpen((value) => !value)}>
          <ClueArt artId={clue.artId} />
          <span>{open ? "Hide pictures" : "Choose a picture"}</span>
        </button>
        {open && (
          <div className="picker-grid" role="listbox" aria-label={`Picture for ${label}`}>
            {CLUE_PICKER.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                aria-pressed={item.id === clue.artId}
                className={item.id === clue.artId ? "selected" : ""}
                onClick={() => {
                  onArt(item.id);
                  setOpen(false);
                }}
              >
                <ClueArt artId={item.id} />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
