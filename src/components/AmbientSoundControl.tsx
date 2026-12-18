import { useEffect, useRef, useState } from 'react';
import {
  Bird,
  Music,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import type { TimeOfDay } from '../data/schoolData';
import { AMBIENT_PRESETS, type AmbientMix } from '../lib/ambientAudioEngine';
import type { AmbientAudioController } from '../hooks/useAmbientAudio';

interface AmbientSoundControlProps {
  audio: AmbientAudioController;
  timeOfDay: TimeOfDay;
  variant?: 'toolbar' | 'floating';
}

const TIME_AUDIO_NOTE: Record<TimeOfDay, string> = {
  morning: 'Sáng sớm (06:00–19:00) · Gió mai, chim hót & piano trong trẻo',
  sunset: 'Hoàng hôn (19:00–06:00) · Gió dịu, chim chiều & piano ấm áp',
};

const CHANNELS: Array<{
  key: keyof Omit<AmbientMix, 'master'>;
  label: string;
  Icon: typeof Wind;
}> = [
  { key: 'wind', label: 'Tiếng gió xào xạc', Icon: Wind },
  { key: 'birds', label: 'Tiếng chim hót', Icon: Bird },
  { key: 'piano', label: 'Piano cổ tích', Icon: Music },
];

export function AmbientSoundControl({
  audio,
  timeOfDay,
  variant = 'toolbar',
}: AmbientSoundControlProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const savedBeforeMuteRef = useRef<Record<string, number>>({
    wind: 0.48,
    birds: 0.56,
    piano: 0.64,
  });

  // Close mixer popover on outside click or Escape key
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleToggleChannelMute = (key: keyof Omit<AmbientMix, 'master'>) => {
    const current = audio.mix[key];
    if (current > 0.02) {
      savedBeforeMuteRef.current[key] = current;
      audio.updateChannel(key, 0);
    } else {
      audio.updateChannel(key, savedBeforeMuteRef.current[key] || 0.55);
    }
  };

  const isFloating = variant === 'floating';

  return (
    <div
      ref={containerRef}
      className={
        isFloating
          ? 'fixed bottom-5 right-5 z-40 hidden sm:block'
          : 'relative inline-flex items-center'
      }
    >
      {/* Compact Split Liquid Glass Trigger */}
      <div
        className={`inline-flex items-center rounded-2xl overflow-hidden transition-all duration-200 ${
          audio.isPlaying
            ? 'liquid-glass text-[#274337] dark:text-[#d5ede1]'
            : 'liquid-glass-soft text-[#47564d] dark:text-[#bfd0c7]'
        }`}
      >
        <button
          type="button"
          onClick={() => void audio.togglePlay()}
          aria-pressed={audio.isPlaying}
          aria-label={
            audio.isPlaying ? 'Tắt âm thanh môi trường' : 'Bật âm thanh môi trường'
          }
          className="inline-flex items-center gap-1.5 pl-3.5 pr-2.5 py-2 text-xs font-bold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
        >
          {audio.isPlaying ? (
            <Volume2
              className="w-3.5 h-3.5 text-[#48685a] dark:text-[#96ccb5] shrink-0"
              aria-hidden="true"
            />
          ) : (
            <VolumeX className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{audio.isPlaying ? 'Đang phát' : 'Âm thanh'}</span>
        </button>

        <span
          aria-hidden="true"
          className="w-px h-4 bg-[#26322b]/12 dark:bg-white/15 shrink-0"
        />

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label="Mở bảng điều chỉnh âm lượng gió, chim và piano"
          className={`px-2.5 py-2 transition-colors cursor-pointer ${
            open
              ? 'text-[#48685a] dark:text-[#96ccb5]'
              : 'hover:text-[#232f28] dark:hover:text-white'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Liquid Glass Ambient Soundscape Mixer Popover */}
      {open && (
        <div
          role="dialog"
          aria-label="Bảng điều chỉnh âm thanh môi trường"
          className={`liquid-glass animate-gentle-fade absolute right-0 z-50 w-[308px] sm:w-[330px] rounded-3xl p-4 sm:p-5 space-y-4 text-[#26322b] dark:text-[#eceae2] ${
            isFloating ? 'bottom-full mb-3' : 'top-full mt-2.5'
          }`}
        >
          {/* Header Row */}
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <h3 className="text-sm font-extrabold text-[#232f28] dark:text-[#f2efe8]">
                Âm thanh khu vườn AIP
              </h3>
              <p className="text-[11px] font-medium text-[#5c6c62] dark:text-[#9db0a6] leading-snug">
                {TIME_AUDIO_NOTE[timeOfDay]}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Đóng bảng âm thanh"
              className="p-1.5 rounded-xl liquid-glass-soft text-[#54645b] dark:text-[#b2c2b9] hover:text-[#232f28] dark:hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Play / Pause Primary Action */}
          <button
            type="button"
            onClick={() => void audio.togglePlay()}
            className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              audio.isPlaying
                ? 'liquid-glass-accent'
                : 'liquid-glass-soft text-[#2b3b32] dark:text-[#e6efe9] hover:scale-[1.01]'
            }`}
          >
            {audio.isPlaying ? (
              <>
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                <span>Đang phát không gian âm thanh · Nhấn để tắt</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4" aria-hidden="true" />
                <span>Bật âm thanh gió, chim & piano cổ tích</span>
              </>
            )}
          </button>

          {/* 3 Independent Layer Sliders */}
          <div className="space-y-3">
            {CHANNELS.map(({ key, label, Icon }) => {
              const pct = Math.round(audio.mix[key] * 100);
              const isMuted = pct === 0;
              return (
                <div key={key} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => handleToggleChannelMute(key)}
                      className={`inline-flex items-center gap-2 font-bold transition-colors cursor-pointer ${
                        isMuted
                          ? 'text-[#7c8a82] dark:text-[#788a81] line-through'
                          : 'text-[#2c3a32] dark:text-[#e6ece8]'
                      }`}
                    >
                      <Icon
                        className={`w-3.5 h-3.5 ${
                          isMuted
                            ? 'text-[#8c9991]'
                            : 'text-[#48685a] dark:text-[#96ccb5]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{label}</span>
                    </button>
                    <span className="tabular-nums text-[11px] font-bold text-[#5d6c63] dark:text-[#9cb0a5]">
                      {pct}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={pct}
                    aria-label={`Âm lượng ${label}`}
                    onChange={(e) => {
                      audio.updateChannel(key, Number(e.target.value) / 100);
                    }}
                    className="ambient-slider w-full"
                  />
                </div>
              );
            })}
          </div>

          {/* 3 Curated Mood Presets */}
          <div className="pt-1 border-t border-white/50 dark:border-white/10 space-y-2">
            <p className="text-[11px] font-bold text-[#5d6c63] dark:text-[#9bb0a5]">
              Gợi ý hòa âm nhanh
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {AMBIENT_PRESETS.map((preset) => {
                const isActive =
                  audio.isPlaying &&
                  Math.abs(audio.mix.wind - preset.mix.wind) < 0.06 &&
                  Math.abs(audio.mix.birds - preset.mix.birds) < 0.06 &&
                  Math.abs(audio.mix.piano - preset.mix.piano) < 0.06;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => void audio.applyPreset(preset.mix)}
                    className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap truncate ${
                      isActive
                        ? 'liquid-glass-accent'
                        : 'liquid-glass-track text-[#425249] dark:text-[#c0d1c8] hover:text-[#232f28] dark:hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
