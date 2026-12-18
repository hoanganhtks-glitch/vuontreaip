import { useEffect } from 'react';
import type { User } from 'firebase/auth';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  CAMPUS_ZONES,
  type TimeOfDay,
  type ZoneId,
} from '../data/schoolData';
import { GateNoticeboardView } from './zones/GateNoticeboardView';
import { ClassroomDetailView } from './zones/ClassroomDetailView';
import { KitchenMenuView } from './zones/KitchenMenuView';
import { AdmissionsOfficeView } from './zones/AdmissionsOfficeView';
import { PlaygroundDetailView } from './zones/PlaygroundDetailView';
import { ExhibitionEventsView } from './zones/ExhibitionEventsView';

interface ZoneExplorerModalProps {
  zoneId: ZoneId | null;
  timeOfDay: TimeOfDay;
  user: User | null;
  authReady: boolean;
  preselectedClass: 'lop-vung' | 'lop-nang' | 'lop-thanh' | null;
  preselectedNote: string;
  onClose: () => void;
  onSelectZone: (id: ZoneId) => void;
  onBookForClass: (classId: 'lop-vung' | 'lop-nang' | 'lop-thanh') => void;
  onRegisterEventInterest: (eventTitle: string) => void;
}

export function ZoneExplorerModal({
  zoneId,
  timeOfDay,
  user,
  authReady,
  preselectedClass,
  preselectedNote,
  onClose,
  onSelectZone,
  onBookForClass,
  onRegisterEventInterest,
}: ZoneExplorerModalProps) {
  const currentIndex = zoneId ? CAMPUS_ZONES.findIndex((z) => z.id === zoneId) : -1;
  const zone = currentIndex >= 0 ? CAMPUS_ZONES[currentIndex] : null;

  useEffect(() => {
    if (!zone) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        const nextIdx = (currentIndex + 1) % CAMPUS_ZONES.length;
        onSelectZone(CAMPUS_ZONES[nextIdx].id);
      } else if (e.key === 'ArrowLeft' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        const prevIdx = (currentIndex - 1 + CAMPUS_ZONES.length) % CAMPUS_ZONES.length;
        onSelectZone(CAMPUS_ZONES[prevIdx].id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [zone, currentIndex, onClose, onSelectZone]);

  if (!zone) return null;

  const prevZone = CAMPUS_ZONES[(currentIndex - 1 + CAMPUS_ZONES.length) % CAMPUS_ZONES.length];
  const nextZone = CAMPUS_ZONES[(currentIndex + 1) % CAMPUS_ZONES.length];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="zone-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/45 backdrop-blur-md animate-backdrop-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="liquid-glass animate-modal-in relative w-full max-w-[1220px] max-h-[94vh] flex flex-col rounded-3xl text-[#28312b] dark:text-[#eceae2] overflow-hidden">
        {/* Sticky Modal Header */}
        <div className="px-5 sm:px-7 py-4 border-b border-white/55 dark:border-white/12 bg-white/35 dark:bg-white/[0.03] flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-[#647369] dark:text-[#9cb0a5]">
              <span className="tabular-nums font-bold">
                Điểm dừng {zone.order} / 0{CAMPUS_ZONES.length}
              </span>
              <span aria-hidden="true">·</span>
              <span className="shrink-0">{zone.floorLabel}</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="hidden sm:inline truncate">{zone.subtitle}</span>
            </div>
            <h2
              id="zone-modal-title"
              className="text-xl sm:text-2xl font-serif font-extrabold text-[#253029] dark:text-[#f1eee6] truncate mt-0.5 tracking-tight"
            >
              {zone.name}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onSelectZone(prevZone.id)}
              title={`Quay lại: ${prevZone.name}`}
              aria-label={`Chuyển sang ${prevZone.name}`}
              className="liquid-glass-soft hidden md:inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl text-[#34423a] hover:scale-[1.02] transition-all duration-300 whitespace-nowrap cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{prevZone.shortLabel}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectZone(nextZone.id)}
              title={`Đi tiếp: ${nextZone.name}`}
              aria-label={`Chuyển sang ${nextZone.name}`}
              className="liquid-glass-soft hidden md:inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl text-[#34423a] hover:scale-[1.02] transition-all duration-300 whitespace-nowrap cursor-pointer"
            >
              <span>{nextZone.shortLabel}</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng và quay lại hành trình tham quan"
              className="liquid-glass-accent inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl whitespace-nowrap cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Quay lại</span>
            </button>
          </div>
        </div>

        {/* Scrollable Dedicated Zone Content with smooth fade transition per zone */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6">
          <div key={zone.id} className="space-y-6 animate-gentle-fade">
            {/* Atmospheric mood ribbon */}
            <p className="text-xs italic font-medium text-[#5a6a60] dark:text-[#9fb3a8]">
              {zone.atmosphereNote[timeOfDay]}
            </p>

            {zone.id === 'cong-truong' && (
              <GateNoticeboardView zone={zone} timeOfDay={timeOfDay} user={user} />
            )}

            {(zone.id === 'lop-vung' ||
              zone.id === 'lop-nang' ||
              zone.id === 'lop-thanh' ||
              zone.id === 'lop-ngoai-troi') && (
              <ClassroomDetailView
                zone={zone}
                timeOfDay={timeOfDay}
                onSelectZone={onSelectZone}
                onBookForClass={onBookForClass}
                onInquireOutdoorClass={() =>
                  onRegisterEventInterest(
                    'Lớp Học Ngoài Trời (Nghệ thuật & Thực hành cuộc sống — Thứ 4 & Thứ 6)'
                  )
                }
              />
            )}

            {zone.id === 'bep-an' && (
              <KitchenMenuView zone={zone} timeOfDay={timeOfDay} />
            )}

            {zone.id === 'van-phong' && (
              <AdmissionsOfficeView
                zone={zone}
                timeOfDay={timeOfDay}
                user={user}
                authReady={authReady}
                preselectedClass={preselectedClass}
                preselectedNote={preselectedNote}
              />
            )}

            {zone.id === 'san-choi' && (
              <PlaygroundDetailView zone={zone} timeOfDay={timeOfDay} />
            )}

            {zone.id === 'trung-bay' && (
              <ExhibitionEventsView
                zone={zone}
                timeOfDay={timeOfDay}
                user={user}
                onRegisterEventInterest={onRegisterEventInterest}
              />
            )}
          </div>
        </div>

        {/* Mobile Bottom Step Navigation */}
        <div className="md:hidden px-4 py-3 border-t border-white/55 dark:border-white/12 bg-white/35 dark:bg-white/[0.03] flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSelectZone(prevZone.id)}
            className="liquid-glass-soft inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-xl text-[#2d3b33] dark:text-[#dde7e1] cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{prevZone.shortLabel}</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectZone(nextZone.id)}
            className="liquid-glass-soft inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-xl text-[#2d3b33] dark:text-[#dde7e1] cursor-pointer"
          >
            <span>{nextZone.shortLabel}</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
