import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  Clock,
  Compass,
  Pause,
  Play,
  Sun,
  Sunset,
} from 'lucide-react';
import {
  CAMPUS_ZONES,
  SCHOOL_INFO,
  TIME_MODES,
  WALKTHROUGH_NODES,
  WALKTHROUGH_ORDER,
  type TimeOfDay,
  type WalkthroughAction,
  type WalkthroughNode,
  type WalkthroughNodeId,
  type ZoneId,
} from '../data/schoolData';
import { AtmosphereCanvas } from './AtmosphereCanvas';
import { AmbientSoundControl } from './AmbientSoundControl';
import type { AmbientAudioController } from '../hooks/useAmbientAudio';

interface CampusMapStageProps {
  timeOfDay: TimeOfDay;
  isAutoTime: boolean;
  onChangeTimeOfDay: (mode: TimeOfDay) => void;
  onRestoreAutoTime: () => void;
  visitedIds: ZoneId[];
  onSelectZone: (zoneId: ZoneId) => void;
  ambientAudio: AmbientAudioController;
  currentNodeId: WalkthroughNodeId;
  onWalkToNode: (nodeId: WalkthroughNodeId) => void;
}

// Gentle watercolor tint shifts — crisp, unblurred, natural Steiner light
const IMAGE_FILTERS: Record<TimeOfDay, string> = {
  morning: 'brightness(1.01) saturate(0.95)',
  sunset: 'brightness(0.95) saturate(0.98) sepia(0.24) hue-rotate(-6deg)',
};

const ATMOSPHERE_OVERLAYS: Record<TimeOfDay, string> = {
  morning: 'bg-gradient-to-tr from-[#f9f5eb]/12 via-transparent to-[#fdfaf1]/18',
  sunset: 'bg-gradient-to-tr from-[#8d522f]/24 via-[#c98f50]/14 to-[#e6be7c]/18',
};

function ActionDirectionIcon({ direction }: { direction: WalkthroughAction['direction'] }) {
  switch (direction) {
    case 'left':
      return <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case 'right':
      return <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case 'forward':
    case 'up':
      return <ArrowUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case 'back':
      return <ArrowDownLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case 'inspect':
    default:
      return <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
  }
}

export function CampusMapStage({
  timeOfDay,
  isAutoTime,
  onChangeTimeOfDay,
  onRestoreAutoTime,
  visitedIds,
  onSelectZone,
  ambientAudio,
  currentNodeId,
  onWalkToNode,
}: CampusMapStageProps) {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [hoveredAction, setHoveredAction] = useState<WalkthroughAction | null>(null);
  const [motionPaused, setMotionPaused] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Dual-layer gentle crossfade state so scene transitions stay silky and crisp
  const currentNode = WALKTHROUGH_NODES[currentNodeId] ?? WALKTHROUGH_NODES['cong-truong'];
  const [outgoingNode, setOutgoingNode] = useState<WalkthroughNode | null>(null);
  const prevNodeRef = useRef<WalkthroughNode>(currentNode);

  useEffect(() => {
    const prev = prevNodeRef.current;
    if (prev.id !== currentNode.id) {
      setOutgoingNode(prev);
      prevNodeRef.current = currentNode;
      const timer = window.setTimeout(() => {
        setOutgoingNode(null);
      }, 780);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [currentNode]);

  // Preload connected neighbor scenes in the background for zero-flash silky transitions
  useEffect(() => {
    const toPreload = new Set<string>();
    currentNode.actions.forEach((act) => {
      if (act.targetNode) {
        toPreload.add(WALKTHROUGH_NODES[act.targetNode].image);
      }
    });
    const idx = WALKTHROUGH_ORDER.indexOf(currentNode.id);
    if (idx >= 0) {
      const nextId = WALKTHROUGH_ORDER[(idx + 1) % WALKTHROUGH_ORDER.length];
      toPreload.add(WALKTHROUGH_NODES[nextId].image);
    }
    toPreload.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, [currentNode]);

  const modeMeta = TIME_MODES[timeOfDay];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (motionPaused) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setParallax({ x: -nx * 7, y: -ny * 5 });
  };

  const handlePointerLeave = () => {
    setParallax({ x: 0, y: 0 });
    setHoveredAction(null);
  };

  const handleActionClick = (action: WalkthroughAction) => {
    setHoveredAction(null);
    if (action.openZoneModal) {
      onSelectZone(action.openZoneModal);
      return;
    }
    if (action.targetNode) {
      onWalkToNode(action.targetNode);
    }
  };

  return (
    <section id="ban-do" className="w-full pt-6 pb-14 px-4 sm:px-6 lg:px-10">
      <div className="max-w-[1360px] mx-auto space-y-5">
        {/* Top Editorial Heading & Liquid Glass Auto Time Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#5b6a61]">
              <span>{SCHOOL_INFO.fullName}</span>
              <span aria-hidden="true">·</span>
              <span>{SCHOOL_INFO.philosophy}</span>
              <span aria-hidden="true">·</span>
              <span>Tham quan góc nhìn người đi bộ</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.5rem] font-extrabold leading-[1.16] tracking-tight text-[#232f28] text-balance">
              Bước từng bước qua khu vườn màu nước của Vườn Trẻ AIP
            </h1>
          </div>

          {/* 2-Mode Automatic Time-of-day Switcher + Ambient Sound + Motion Toggle */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div
              role="group"
              aria-label="Chọn ánh sáng tham quan Sáng sớm hoặc Hoàng hôn"
              className="inline-flex items-center p-1 rounded-2xl liquid-glass-track"
            >
              {(
                [
                  { id: 'morning', label: 'Sáng sớm', Icon: Sun },
                  { id: 'sunset', label: 'Hoàng hôn', Icon: Sunset },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = timeOfDay === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onChangeTimeOfDay(id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'liquid-glass-accent'
                        : 'text-[#4d5c53] hover:text-[#232f28]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}

              {!isAutoTime && (
                <button
                  type="button"
                  onClick={onRestoreAutoTime}
                  title="Tự động đổi ánh sáng theo giờ thực tế (06:00–19:00 Sáng sớm · 19:00–06:00 Hoàng hôn)"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold rounded-xl text-[#48685a] hover:bg-white/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Clock className="w-3 h-3" aria-hidden="true" />
                  <span>Tự động</span>
                </button>
              )}
            </div>

            <AmbientSoundControl
              audio={ambientAudio}
              timeOfDay={timeOfDay}
              variant="toolbar"
            />

            <button
              type="button"
              onClick={() => setMotionPaused((prev) => !prev)}
              aria-label={motionPaused ? 'Bật chuyển động nhẹ' : 'Tạm dừng chuyển động nhẹ'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-2xl liquid-glass-soft text-[#47564d] hover:scale-[1.02] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {motionPaused ? (
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{motionPaused ? 'Chạy gió' : 'Tạm dừng'}</span>
            </button>
          </div>
        </div>

        {/* Crisp First-Person Watercolor Walkthrough Viewport framed in Liquid Glass */}
        <div
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-3xl overflow-hidden liquid-glass p-0 select-none"
        >
          {/* Crisp Single-Plane Smooth Cross-Dissolve Watercolor Scenes with Gentle Parallax */}
          <div
            className="absolute inset-0 transition-transform duration-500 ease-out will-change-transform"
            style={{
              transform: `scale(1.035) translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
            }}
          >
            {/* Outgoing scene smoothly dissolving out */}
            {outgoingNode && !failedImages[outgoingNode.image] && (
              <img
                key={`out-${outgoingNode.id}-${outgoingNode.image}`}
                src={outgoingNode.image}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover animate-scene-out pointer-events-none"
                style={{
                  filter: IMAGE_FILTERS[timeOfDay],
                  objectPosition: outgoingNode.imagePosition || '50% 50%',
                }}
              />
            )}

            {/* Incoming active scene smoothly dissolving in — 100% sharp original artwork */}
            {!failedImages[currentNode.image] ? (
              <img
                key={`in-${currentNode.id}-${currentNode.image}`}
                src={currentNode.image}
                alt={currentNode.imageAlt}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedImages((prev) => ({ ...prev, [currentNode.image]: true }))
                }
                className={`absolute inset-0 w-full h-full object-cover transition-[filter] duration-700 ${
                  outgoingNode ? 'animate-scene-in' : ''
                }`}
                style={{
                  filter: IMAGE_FILTERS[timeOfDay],
                  objectPosition: currentNode.imagePosition || '50% 50%',
                }}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#e7e2d4] via-[#f4efe4] to-[#dce4d9] flex items-center justify-center">
                <span className="text-xl font-bold text-[#48685a]">{currentNode.name}</span>
              </div>
            )}
          </div>

          {/* Watercolor atmosphere tint */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 transition-colors duration-700 ${ATMOSPHERE_OVERLAYS[timeOfDay]}`}
          />

          {/* Subtle paper vignette & bottom readability scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/38 via-black/10 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/72 via-black/32 to-transparent"
          />

          {/* Gentle Steiner Canvas Particles (Morning petals / Sunset breeze motes) */}
          <AtmosphereCanvas timeOfDay={timeOfDay} paused={motionPaused} />

          {/* Top-left & Top-right Liquid Glass Status Pills inside Viewport */}
          <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 text-white">
            <div
              key={`crumb-${currentNode.id}`}
              className="flex items-center gap-2 text-xs font-bold liquid-glass-media-dark px-3.5 py-2 rounded-2xl animate-gentle-fade"
            >
              <Compass className="w-3.5 h-3.5 text-[#ebd5a2] shrink-0" aria-hidden="true" />
              <span className="tabular-nums">Vị trí {currentNode.stepNumber}</span>
              <span aria-hidden="true">·</span>
              <span>{currentNode.floorLabel}</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="hidden sm:inline">{currentNode.name}</span>
            </div>

            <div className="text-xs font-bold liquid-glass-media-dark px-3.5 py-2 rounded-2xl tabular-nums">
              Đã khám phá {visitedIds.length}/{CAMPUS_ZONES.length} phân khu
            </div>
          </div>

          {/* First-Person On-Scene Liquid Glass Directional Stepping Controls */}
          <div key={`actions-${currentNode.id}`} className="absolute inset-0 z-10">
            {currentNode.actions.map((action, index) => {
              const isInspect = action.direction === 'inspect';
              const isBack = action.direction === 'back';
              const isHovered = hoveredAction?.id === action.id;
              return (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => handleActionClick(action)}
                  onMouseEnter={() => setHoveredAction(action)}
                  onFocus={() => setHoveredAction(action)}
                  onMouseLeave={() =>
                    setHoveredAction((cur) => (cur?.id === action.id ? null : cur))
                  }
                  style={{
                    left: `${action.x}%`,
                    top: `${action.y}%`,
                    animationDelay: `${110 + index * 55}ms`,
                  }}
                  aria-label={action.hint ? `${action.label}: ${action.hint}` : action.label}
                  className={`group absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all duration-300 ease-out whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8cf91] animate-hotspot-in ${
                    isHovered
                      ? 'liquid-glass-accent scale-105 text-white'
                      : isBack
                        ? 'liquid-glass-media-dark text-white hover:scale-105'
                        : isInspect
                          ? 'liquid-glass-media-light text-[#2e493d] hover:scale-105'
                          : 'liquid-glass-media-light text-[#24322a] hover:scale-105'
                  }`}
                >
                  <ActionDirectionIcon direction={action.direction} />
                  <span>{action.label}</span>
                </button>
              );
            })}
          </div>

          {/* Bottom Liquid Glass Narrative Dock with Direct Inspect CTA */}
          <div className="absolute inset-x-3 sm:inset-x-4 bottom-3 sm:bottom-4 z-20">
            <div
              key={`narration-${currentNode.id}`}
              className="rounded-2xl liquid-glass-media-dark px-4 sm:px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-white animate-gentle-fade"
            >
              <div className="max-w-3xl space-y-0.5">
                <p className="text-xs text-white/80 font-semibold">
                  {hoveredAction?.hint
                    ? hoveredAction.label
                    : `${currentNode.name} · ${modeMeta.timeHint}`}
                </p>
                <p className="text-sm sm:text-[15px] text-white/95 font-medium leading-snug">
                  {hoveredAction?.hint || currentNode.narration}
                </p>
              </div>

              {currentNode.primaryInspectZone && currentNode.primaryInspectLabel && (
                <button
                  type="button"
                  onClick={() => onSelectZone(currentNode.primaryInspectZone!)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl liquid-glass-media-light text-[#23322a] hover:bg-white text-xs font-bold transition-all duration-200 hover:-translate-y-[1px] whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#48685a]" aria-hidden="true" />
                  <span>{currentNode.primaryInspectLabel}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Liquid Glass Walking Route Breadcrumb Strip (10 Stops) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 pt-0.5">
          {WALKTHROUGH_ORDER.map((nodeId) => {
            const node = WALKTHROUGH_NODES[nodeId];
            const isCurrent = nodeId === currentNodeId;
            const isVisited = nodeId !== 'sanh-chinh' && visitedIds.includes(nodeId as ZoneId);
            return (
              <button
                key={`step-${nodeId}`}
                type="button"
                onClick={() => onWalkToNode(nodeId)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
                  isCurrent
                    ? 'liquid-glass-accent'
                    : 'liquid-glass-soft text-[#324138] hover:-translate-y-[1px]'
                }`}
              >
                <span
                  className={`tabular-nums ${
                    isCurrent ? 'text-white/85' : 'text-[#738279]'
                  }`}
                >
                  {node.stepNumber}.
                </span>
                <span>{node.shortLabel}</span>
                {isVisited && !isCurrent && (
                  <Check className="w-3.5 h-3.5 text-[#48685a]" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
