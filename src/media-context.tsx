import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { stopQuestionMotif, syncAudioGain } from "./audio";
import { mediaPrefs } from "./media";
import { cancelQuestionIntro } from "./question";
import { cancelSpeech, preloadQuestionClip, prepareVoices, primeSpeech, resetSpeechPrime, stopQuestionClip, syncQuestionClipVolume } from "./speech";
import { loadMedia, saveMedia, type SavedMedia } from "./storage";

interface MediaApi extends SavedMedia {
  setSound: (sound: boolean) => void;
  setVoice: (voice: boolean) => void;
  setVolume: (volume: number) => void;
}

const MediaContext = createContext<MediaApi | null>(null);

function apply(next: SavedMedia): void {
  mediaPrefs.sound = next.sound;
  mediaPrefs.voice = next.voice;
  mediaPrefs.volume = next.volume;
  saveMedia(next);
  syncAudioGain();
  syncQuestionClipVolume();
}

export function MediaProvider({ children }: { children: ReactNode }) {
  const [media, setMedia] = useState<SavedMedia>(() => {
    const loaded = loadMedia();
    mediaPrefs.sound = loaded.sound;
    mediaPrefs.voice = loaded.voice;
    mediaPrefs.volume = loaded.volume;
    return loaded;
  });

  useEffect(() => {
    prepareVoices();
    preloadQuestionClip();
  }, []);

  const api = useMemo<MediaApi>(() => {
    const update = (partial: Partial<SavedMedia>) => {
      setMedia((prev) => {
        const next = { ...prev, ...partial };
        apply(next);
        return next;
      });
      if (partial.voice === false) {
        resetSpeechPrime();
        cancelQuestionIntro();
        cancelSpeech();
        stopQuestionClip();
        stopQuestionMotif();
      } else if (partial.voice === true) {
        mediaPrefs.voice = true;
        primeSpeech();
      } else if (partial.sound === false) {
        stopQuestionMotif();
      }
    };
    return {
      ...media,
      setSound: (sound) => update({ sound }),
      setVoice: (voice) => update({ voice }),
      setVolume: (volume) => update({ volume }),
    };
  }, [media]);

  return <MediaContext.Provider value={api}>{children}</MediaContext.Provider>;
}

export function useMedia(): MediaApi {
  const value = useContext(MediaContext);
  if (!value) throw new Error("Sound controls are only available inside the game.");
  return value;
}
