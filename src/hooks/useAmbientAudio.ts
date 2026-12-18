import { useCallback, useEffect, useState } from 'react';
import type { TimeOfDay } from '../data/schoolData';
import {
  ambientAudioEngine,
  DEFAULT_AMBIENT_MIX,
  type AmbientMix,
} from '../lib/ambientAudioEngine';

const MIX_STORAGE_KEY = 'vuon_tre_aip_ambient_mix_v1';

function loadSavedMix(): AmbientMix {
  try {
    const raw = window.localStorage.getItem(MIX_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_AMBIENT_MIX };
    const parsed = JSON.parse(raw) as Partial<AmbientMix>;
    return {
      wind: typeof parsed.wind === 'number' ? parsed.wind : DEFAULT_AMBIENT_MIX.wind,
      birds: typeof parsed.birds === 'number' ? parsed.birds : DEFAULT_AMBIENT_MIX.birds,
      piano: typeof parsed.piano === 'number' ? parsed.piano : DEFAULT_AMBIENT_MIX.piano,
      master: typeof parsed.master === 'number' ? parsed.master : DEFAULT_AMBIENT_MIX.master,
    };
  } catch {
    return { ...DEFAULT_AMBIENT_MIX };
  }
}

export interface AmbientAudioController {
  isPlaying: boolean;
  mix: AmbientMix;
  togglePlay: () => Promise<void>;
  updateChannel: (channel: keyof AmbientMix, value: number) => void;
  applyPreset: (preset: Omit<AmbientMix, 'master'>) => Promise<void>;
}

export function useAmbientAudio(timeOfDay: TimeOfDay): AmbientAudioController {
  const [isPlaying, setIsPlaying] = useState(false);
  const [mix, setMix] = useState<AmbientMix>(loadSavedMix);

  // Sync audio mood (tempo, bird cadence, piano warmth) with website time-of-day
  useEffect(() => {
    ambientAudioEngine.setTimeOfDay(timeOfDay);
  }, [timeOfDay]);

  // Sync volume mix with Web Audio engine and persist preferences locally
  useEffect(() => {
    ambientAudioEngine.setMix(mix);
    try {
      window.localStorage.setItem(MIX_STORAGE_KEY, JSON.stringify(mix));
    } catch {
      // ignore private browsing storage errors
    }
  }, [mix]);

  // Gently stop audio on unmount
  useEffect(() => {
    return () => {
      ambientAudioEngine.stop();
    };
  }, []);

  const togglePlay = useCallback(async () => {
    if (ambientAudioEngine.getIsPlaying()) {
      ambientAudioEngine.stop();
      setIsPlaying(false);
    } else {
      ambientAudioEngine.setTimeOfDay(timeOfDay);
      ambientAudioEngine.setMix(mix);
      const started = await ambientAudioEngine.start();
      setIsPlaying(started);
    }
  }, [mix, timeOfDay]);

  const updateChannel = useCallback((channel: keyof AmbientMix, value: number) => {
    const clamped = Math.max(0, Math.min(1, value));
    setMix((prev) => ({
      ...prev,
      [channel]: clamped,
    }));
  }, []);

  const applyPreset = useCallback(
    async (preset: Omit<AmbientMix, 'master'>) => {
      const nextMix: AmbientMix = {
        ...mix,
        ...preset,
      };
      setMix(nextMix);
      ambientAudioEngine.setMix(nextMix);
      if (!ambientAudioEngine.getIsPlaying()) {
        ambientAudioEngine.setTimeOfDay(timeOfDay);
        const started = await ambientAudioEngine.start();
        setIsPlaying(started);
      }
    },
    [mix, timeOfDay]
  );

  return {
    isPlaying,
    mix,
    togglePlay,
    updateChannel,
    applyPreset,
  };
}
